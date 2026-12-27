import { computeFreshness, isHospitalType, planSchema, subscriptionAssignSchema, tenantCreateSchema, tenantSuspendSchema, tenantUpdateSchema } from "@pharmasetu/shared";
import { Router } from "express";
import { z } from "zod";
import { auditReq } from "../lib/audit.js";
import { badRequest, conflict, notFound, parse } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import { iso, paginate } from "../lib/serialize.js";
import { requirePlatformAdmin } from "../middleware/auth.js";
import { hashPassword } from "../services/auth.service.js";
import { getEntitlements } from "../services/billing.service.js";
import { getLicenceTypes } from "../services/platform.service.js";
import { evaluateReadiness, profileCompletion } from "../services/readiness.service.js";
import { publicUrlFor } from "../services/tenant-context.js";

export const adminRouter = Router();
adminRouter.use(requirePlatformAdmin);
const DAY = 86_400_000;

adminRouter.get("/stats", async (_req, res) => {
  const now = new Date();
  const [tenants, medicines, publications7d, users, leads, latestPubs] = await Promise.all([
    prisma.tenant.findMany({ select: { id: true, status: true, type: true, isDemo: true, website: { select: { isPublished: true } }, settings: { select: { publishCycleDays: true, dueSoonDays: true } } } }),
    prisma.medicine.count({ where: { archivedAt: null } }),
    prisma.stockPublication.count({ where: { publishedAt: { gte: new Date(now.getTime() - 7 * DAY) } } }),
    prisma.user.count(),
    prisma.leadRequest.count({ where: { status: "NEW" } }),
    prisma.stockPublication.groupBy({ by: ["tenantId"], _max: { publishedAt: true } }),
  ]);
  const lastBy = new Map(latestPubs.map((p) => [p.tenantId, p._max.publishedAt]));
  const freshness = tenants.map((t) => computeFreshness(lastBy.get(t.id) ?? null, now, t.settings?.publishCycleDays ?? 7, t.settings?.dueSoonDays ?? 2).state);
  const weeks: { week: string; publications: number }[] = [];
  for (let i = 7; i >= 0; i--) {
    const start = new Date(now.getTime() - (i + 1) * 7 * DAY);
    const end = new Date(now.getTime() - i * 7 * DAY);
    weeks.push({ week: end.toISOString().slice(0, 10), publications: await prisma.stockPublication.count({ where: { publishedAt: { gte: start, lt: end } } }) });
  }
  res.json({
    tenants: {
      total: tenants.length,
      active: tenants.filter((t) => t.status === "ACTIVE").length,
      onboarding: tenants.filter((t) => t.status === "ONBOARDING").length,
      suspended: tenants.filter((t) => t.status === "SUSPENDED").length,
      retail: tenants.filter((t) => t.type === "RETAIL").length,
      hospital: tenants.filter((t) => isHospitalType(t.type)).length,
      demo: tenants.filter((t) => t.isDemo).length,
      websitesLive: tenants.filter((t) => t.website?.isPublished).length,
    },
    stock: {
      current: freshness.filter((f) => f === "CURRENT").length,
      dueSoon: freshness.filter((f) => f === "DUE_SOON").length,
      overdue: freshness.filter((f) => f === "OVERDUE").length,
      never: freshness.filter((f) => f === "NEVER").length,
    },
    medicines,
    publications7d,
    users,
    newLeads: leads,
    publicationsByWeek: weeks,
  });
});

adminRouter.get("/tenants", async (req, res) => {
  const q = parse(z.object({ q: z.string().max(100).optional(), status: z.enum(["ONBOARDING", "ACTIVE", "SUSPENDED"]).optional() }), req.query);
  const rows = await prisma.tenant.findMany({
    where: {
      ...(q.status ? { status: q.status } : {}),
      ...(q.q ? { OR: [{ name: { contains: q.q, mode: "insensitive" } }, { slug: { contains: q.q, mode: "insensitive" } }] } : {}),
    },
    include: {
      website: { select: { isPublished: true } },
      settings: true,
      memberships: { where: { role: { key: "OWNER" } }, include: { user: { select: { email: true, name: true } } }, take: 1 },
      publications: { orderBy: { publishedAt: "desc" }, take: 1, select: { publishedAt: true } },
      _count: { select: { medicines: { where: { archivedAt: null } } } },
    },
    orderBy: { createdAt: "asc" },
  });
  const items = await Promise.all(
    rows.map(async (t) => {
      const ent = await getEntitlements(t.id);
      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        type: t.type,
        status: t.status,
        isDemo: t.isDemo,
        owner: t.memberships[0]?.user ?? null,
        websitePublished: Boolean(t.website?.isPublished),
        publicUrl: publicUrlFor(t.slug),
        medicineCount: t._count.medicines,
        freshness: computeFreshness(t.publications[0]?.publishedAt ?? null, new Date(), t.settings?.publishCycleDays ?? 7, t.settings?.dueSoonDays ?? 2),
        onboarding: await profileCompletion(t.id),
        subscription: { plan: ent.plan?.name ?? null, status: ent.status },
        createdAt: iso(t.createdAt),
      };
    }),
  );
  res.json({ items });
});

adminRouter.post("/tenants", async (req, res) => {
  const data = parse(tenantCreateSchema, req.body);
  if (await prisma.tenant.findUnique({ where: { slug: data.slug } })) throw conflict("This slug is already taken", { fieldErrors: { slug: "Already taken" } });
  const existingUser = await prisma.user.findUnique({ where: { email: data.ownerEmail } });
  if (existingUser?.isPlatformAdmin) throw conflict("Owner email belongs to a platform administrator");
  const ownerRole = await prisma.role.findUniqueOrThrow({ where: { key: "OWNER" } });
  const plan = data.planKey ? await prisma.subscriptionPlan.findUnique({ where: { key: data.planKey } }) : null;
  if (data.planKey && !plan) throw badRequest("Unknown plan");
  const lead = data.leadId ? await prisma.leadRequest.findUnique({ where: { id: data.leadId } }) : null;
  if (data.leadId && !lead) throw badRequest("Lead not found");
  if (lead?.status === "CONVERTED") throw conflict("This lead has already been converted into a pharmacy");
  const passwordHash = await hashPassword(data.ownerPassword);

  const tenant = await prisma.$transaction(async (tx) => {
    const t = await tx.tenant.create({ data: { name: data.name, slug: data.slug, type: data.type, status: "ONBOARDING" } });
    await tx.pharmacyProfile.create({ data: { tenantId: t.id, legalName: data.name, city: data.city, state: "Uttar Pradesh" } });
    await tx.tenantSettings.create({ data: { tenantId: t.id, hospitalDisclosureEnabled: isHospitalType(data.type) } });
    await tx.websiteSettings.create({ data: { tenantId: t.id, ...(data.theme ? { theme: data.theme } : {}), ...(data.primaryColor ? { primaryColor: data.primaryColor } : {}) } });
    const user = existingUser ?? (await tx.user.create({ data: { email: data.ownerEmail, name: data.ownerName, passwordHash } }));
    await tx.tenantMembership.create({ data: { tenantId: t.id, userId: user.id, roleId: ownerRole.id } });
    if (plan) {
      await tx.subscription.create({ data: { tenantId: t.id, planId: plan.id, status: "TRIAL", endsAt: new Date(Date.now() + 30 * DAY), graceEndsAt: new Date(Date.now() + 45 * DAY), notes: "30-day trial created by platform admin" } });
    }
    if (lead) {
      const details = lead.details && typeof lead.details === "object" && !Array.isArray(lead.details) ? (lead.details as Record<string, unknown>) : {};
      await tx.leadRequest.update({ where: { id: lead.id }, data: { status: "CONVERTED", details: { ...details, convertedTenantId: t.id } } });
    }
    await auditReq(req, { tenantId: t.id, action: "admin.tenant_created", entityType: "Tenant", entityId: t.id, summary: `Pharmacy "${t.name}" created with owner ${data.ownerEmail}${lead ? " from a marketing lead" : ""}` }, tx);
    return t;
  });
  res.status(201).json({ id: tenant.id, slug: tenant.slug, ownerExisted: Boolean(existingUser) });
});

adminRouter.get("/tenants/:id", async (req, res) => {
  const t = await prisma.tenant.findUnique({
    where: { id: String(req.params.id) },
    include: {
      profile: true,
      website: true,
      settings: true,
      memberships: { include: { user: { select: { id: true, email: true, name: true, lastLoginAt: true, status: true } }, role: true } },
      publications: { orderBy: { publishedAt: "desc" }, take: 10 },
      _count: { select: { medicines: { where: { archivedAt: null } }, licences: true, pharmacists: true, imports: true } },
    },
  });
  if (!t) throw notFound("Tenant not found");
  const [readiness, ent, logs, inv] = await Promise.all([
    evaluateReadiness(t.id),
    getEntitlements(t.id),
    prisma.auditLog.findMany({ where: { tenantId: t.id }, orderBy: { createdAt: "desc" }, take: 25, include: { user: { select: { name: true } } } }),
    prisma.medicine.groupBy({ by: ["availability"], where: { tenantId: t.id, archivedAt: null }, _count: { _all: true } }),
  ]);
  // Aggregate counts only — the admin console does not expose a tenant's private inventory records.
  res.json({
    id: t.id, name: t.name, slug: t.slug, type: t.type, status: t.status, isDemo: t.isDemo, suspendedAt: iso(t.suspendedAt), suspendedReason: t.suspendedReason,
    createdAt: iso(t.createdAt), publicUrl: publicUrlFor(t.slug), websitePublished: Boolean(t.website?.isPublished),
    profile: t.profile ? { city: t.profile.city, phone: t.profile.phone, licenceHolderName: t.profile.licenceHolderName } : null,
    counts: { ...t._count, inventory: Object.fromEntries(inv.map((i) => [i.availability, i._count._all])) },
    members: t.memberships.map((m) => ({ id: m.id, role: m.role.key, status: m.status, user: { ...m.user, lastLoginAt: iso(m.user.lastLoginAt) } })),
    publications: t.publications.map((p) => ({ id: p.id, publishedAt: iso(p.publishedAt), itemCount: p.itemCount, publishedByName: p.publishedByName })),
    freshness: computeFreshness(t.publications[0]?.publishedAt ?? null, new Date(), t.settings?.publishCycleDays ?? 7, t.settings?.dueSoonDays ?? 2),
    readiness,
    subscription: { status: ent.status, plan: ent.plan ? { key: ent.plan.key, name: ent.plan.name } : null, endsAt: iso(ent.subscription?.endsAt), graceEndsAt: iso(ent.subscription?.graceEndsAt) },
    activity: logs.map((l) => ({ id: l.id, action: l.action, summary: l.summary, userName: l.user?.name ?? null, createdAt: iso(l.createdAt) })),
  });
});

adminRouter.put("/tenants/:id", async (req, res) => {
  const data = parse(tenantUpdateSchema, req.body);
  const t = await prisma.tenant.findUnique({ where: { id: String(req.params.id) } });
  if (!t) throw notFound("Tenant not found");
  const updated = await prisma.tenant.update({ where: { id: t.id }, data });
  if (data.type && !isHospitalType(data.type)) await prisma.tenantSettings.updateMany({ where: { tenantId: t.id }, data: { hospitalDisclosureEnabled: false } });
  if (data.type && isHospitalType(data.type) && !isHospitalType(t.type)) await prisma.tenantSettings.updateMany({ where: { tenantId: t.id }, data: { hospitalDisclosureEnabled: true } });
  await auditReq(req, { tenantId: t.id, action: "admin.tenant_updated", entityType: "Tenant", entityId: t.id, summary: `Tenant updated${data.type && data.type !== t.type ? ` (type ${t.type} → ${data.type})` : ""}` });
  res.json({ id: updated.id, type: updated.type, name: updated.name });
});

adminRouter.post("/tenants/:id/activate", async (req, res) => {
  const t = await prisma.tenant.findUnique({ where: { id: String(req.params.id) } });
  if (!t) throw notFound("Tenant not found");
  await prisma.tenant.update({ where: { id: t.id }, data: { status: "ACTIVE", onboardingCompletedAt: t.onboardingCompletedAt ?? new Date(), suspendedAt: null, suspendedReason: null } });
  await auditReq(req, { tenantId: t.id, action: t.status === "SUSPENDED" ? "admin.tenant_reactivated" : "admin.tenant_activated", entityType: "Tenant", entityId: t.id, summary: `Pharmacy "${t.name}" ${t.status === "SUSPENDED" ? "reactivated" : "activated"}` });
  res.json({ ok: true });
});

adminRouter.post("/tenants/:id/suspend", async (req, res) => {
  const { reason } = parse(tenantSuspendSchema, req.body);
  const t = await prisma.tenant.findUnique({ where: { id: String(req.params.id) }, include: { memberships: true } });
  if (!t) throw notFound("Tenant not found");
  await prisma.$transaction(async (tx) => {
    await tx.tenant.update({ where: { id: t.id }, data: { status: "SUSPENDED", suspendedAt: new Date(), suspendedReason: reason } });
    // End live sessions of members who have no other active pharmacy.
    for (const m of t.memberships) {
      const others = await tx.tenantMembership.count({ where: { userId: m.userId, status: "ACTIVE", tenantId: { not: t.id }, tenant: { status: { not: "SUSPENDED" } } } });
      if (others === 0) await tx.refreshSession.updateMany({ where: { userId: m.userId, revokedAt: null }, data: { revokedAt: new Date(), revokeReason: "tenant_suspended" } });
    }
    await auditReq(req, { tenantId: t.id, action: "admin.tenant_suspended", entityType: "Tenant", entityId: t.id, summary: `Pharmacy "${t.name}" suspended: ${reason}` }, tx);
  });
  res.json({ ok: true });
});

adminRouter.get("/users", async (req, res) => {
  const q = parse(z.object({ q: z.string().max(100).optional() }), req.query);
  const rows = await prisma.user.findMany({
    where: q.q ? { OR: [{ email: { contains: q.q, mode: "insensitive" } }, { name: { contains: q.q, mode: "insensitive" } }] } : {},
    include: { memberships: { include: { tenant: { select: { name: true, slug: true } }, role: true } } },
    orderBy: { createdAt: "asc" },
    take: 500,
  });
  res.json({
    items: rows.map((u) => ({
      id: u.id, email: u.email, name: u.name, isPlatformAdmin: u.isPlatformAdmin, isDemo: u.isDemo, status: u.status, lastLoginAt: iso(u.lastLoginAt), createdAt: iso(u.createdAt),
      memberships: u.memberships.map((m) => ({ tenant: m.tenant.name, slug: m.tenant.slug, role: m.role.key, status: m.status })),
    })),
  });
});

adminRouter.post("/users/:id/:action", async (req, res) => {
  const action = String(req.params.action);
  if (action !== "disable" && action !== "enable") throw notFound();
  if (String(req.params.id) === req.user!.id) throw badRequest("You cannot change your own account status");
  const u = await prisma.user.findUnique({ where: { id: String(req.params.id) } });
  if (!u) throw notFound("User not found");
  await prisma.user.update({ where: { id: u.id }, data: { status: action === "disable" ? "DISABLED" : "ACTIVE" } });
  if (action === "disable") await prisma.refreshSession.updateMany({ where: { userId: u.id, revokedAt: null }, data: { revokedAt: new Date(), revokeReason: "user_disabled" } });
  await auditReq(req, { tenantId: null, action: `admin.user_${action}d`, entityType: "User", entityId: u.id, summary: `User ${u.email} ${action}d` });
  res.json({ ok: true });
});

// ── Plans & subscriptions ──────────────────────────────────────────────────
const planDto = (p: Awaited<ReturnType<typeof prisma.subscriptionPlan.findFirstOrThrow>>) => ({
  id: p.id, key: p.key, name: p.name, description: p.description, priceMonthlyInr: p.priceMonthlyInr.toFixed(2), priceYearlyInr: p.priceYearlyInr.toFixed(2),
  maxMedicines: p.maxMedicines, maxStaff: p.maxStaff, maxBranches: p.maxBranches, features: p.features, isActive: p.isActive, sortOrder: p.sortOrder,
});

adminRouter.get("/plans", async (_req, res) => {
  const rows = await prisma.subscriptionPlan.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { subscriptions: true } } } });
  res.json({ items: rows.map((p) => ({ ...planDto(p), subscriptionCount: p._count.subscriptions })) });
});

adminRouter.post("/plans", async (req, res) => {
  const data = parse(planSchema, req.body);
  const p = await prisma.subscriptionPlan.create({ data });
  await auditReq(req, { tenantId: null, action: "admin.plan_created", entityType: "SubscriptionPlan", entityId: p.id, summary: `Plan ${p.name} created` });
  res.status(201).json(planDto(p));
});

adminRouter.put("/plans/:id", async (req, res) => {
  const data = parse(planSchema, req.body);
  const existing = await prisma.subscriptionPlan.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) throw notFound("Plan not found");
  const p = await prisma.subscriptionPlan.update({ where: { id: existing.id }, data });
  await auditReq(req, { tenantId: null, action: "admin.plan_updated", entityType: "SubscriptionPlan", entityId: p.id, summary: `Plan ${p.name} updated` });
  res.json(planDto(p));
});

adminRouter.get("/subscriptions", async (_req, res) => {
  const tenants = await prisma.tenant.findMany({ select: { id: true, name: true, slug: true, isDemo: true }, orderBy: { createdAt: "asc" } });
  const items = await Promise.all(
    tenants.map(async (t) => {
      const e = await getEntitlements(t.id);
      return {
        tenant: t,
        status: e.status,
        plan: e.plan ? { key: e.plan.key, name: e.plan.name } : null,
        startsAt: iso(e.subscription?.startsAt),
        endsAt: iso(e.subscription?.endsAt),
        graceEndsAt: iso(e.subscription?.graceEndsAt),
        notes: e.subscription?.notes ?? null,
      };
    }),
  );
  res.json({ items });
});

/** Manual activation / renewal / expiry. Creates a new subscription record (history is preserved). */
adminRouter.post("/subscriptions", async (req, res) => {
  const data = parse(subscriptionAssignSchema, req.body);
  const [tenant, plan] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: data.tenantId } }),
    prisma.subscriptionPlan.findUnique({ where: { key: data.planKey } }),
  ]);
  if (!tenant) throw notFound("Tenant not found");
  if (!plan) throw notFound("Plan not found");
  const startsAt = data.startsAt ?? new Date();
  const endsAt = data.endsAt ?? new Date(startsAt.getTime() + 365 * DAY);
  if (endsAt <= startsAt) throw badRequest("End date must be after start date");
  const s = await prisma.subscription.create({
    data: { tenantId: tenant.id, planId: plan.id, status: data.status, startsAt, endsAt, graceEndsAt: new Date(endsAt.getTime() + data.graceDays * DAY), notes: data.notes, billingProvider: "manual" },
  });
  await auditReq(req, { tenantId: tenant.id, action: "admin.subscription_set", entityType: "Subscription", entityId: s.id, summary: `${plan.name} set to ${data.status} until ${endsAt.toISOString().slice(0, 10)}` });
  res.status(201).json({ id: s.id });
});

// ── Audit & leads ──────────────────────────────────────────────────────────
adminRouter.get("/audit-logs", async (req, res) => {
  const q = parse(z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(50), tenantId: z.string().optional(), action: z.string().max(60).optional() }), req.query);
  const where = { ...(q.tenantId ? { tenantId: q.tenantId } : {}), ...(q.action ? { action: { startsWith: q.action } } : {}) };
  const [total, rows] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { user: { select: { name: true, email: true } }, tenant: { select: { name: true } } } }),
  ]);
  res.json(paginate(rows.map((l) => ({ id: l.id, action: l.action, summary: l.summary, tenant: l.tenant?.name ?? null, user: l.user?.email ?? null, ip: l.ip, createdAt: iso(l.createdAt) })), total, q.page, q.pageSize));
});

adminRouter.get("/leads", async (_req, res) => {
  const rows = await prisma.leadRequest.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  res.json({ items: rows.map((l) => ({ ...l, ip: undefined, createdAt: iso(l.createdAt) })) });
});

adminRouter.post("/leads/:id/status", async (req, res) => {
  const { status } = parse(z.object({ status: z.enum(["NEW", "CONTACTED", "CLOSED", "CONVERTED"]) }), req.body);
  await prisma.leadRequest.update({ where: { id: String(req.params.id) }, data: { status } });
  res.json({ ok: true });
});

// ── Regulatory configuration ───────────────────────────────────────────────
adminRouter.get("/settings", async (_req, res) => {
  const checklist = await prisma.complianceChecklistItem.findMany({ orderBy: { sortOrder: "asc" } });
  res.json({ licenceTypes: await getLicenceTypes(), checklist });
});

adminRouter.put("/settings/licence-types", async (req, res) => {
  const types = parse(z.array(z.object({ key: z.string().trim().toUpperCase().regex(/^[A-Z0-9_]{2,30}$/), label: z.string().trim().min(2).max(60), description: z.string().trim().max(200).default("") })).min(1).max(30), req.body?.licenceTypes);
  if (new Set(types.map((t) => t.key)).size !== types.length) throw badRequest("Licence type keys must be unique");
  await prisma.platformSetting.upsert({ where: { key: "licenceTypes" }, create: { key: "licenceTypes", value: types }, update: { value: types } });
  await auditReq(req, { tenantId: null, action: "admin.licence_types_updated", entityType: "PlatformSetting", summary: `Licence types updated (${types.length})` });
  res.json({ licenceTypes: types });
});

adminRouter.put("/settings/checklist/:key", async (req, res) => {
  const data = parse(z.object({ isActive: z.boolean(), label: z.string().trim().min(3).max(120), labelHi: z.string().trim().max(120).nullable().optional(), description: z.string().trim().max(300).nullable().optional() }), req.body);
  const item = await prisma.complianceChecklistItem.findUnique({ where: { key: String(req.params.key) } });
  if (!item) throw notFound("Checklist item not found");
  const updated = await prisma.complianceChecklistItem.update({ where: { key: item.key }, data });
  await auditReq(req, { tenantId: null, action: "admin.checklist_updated", entityType: "ComplianceChecklistItem", entityId: item.id, summary: `Checklist rule "${item.key}" ${data.isActive ? "active" : "deactivated"}` });
  res.json(updated);
});
