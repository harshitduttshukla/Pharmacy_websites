import type { ActivityEntry, DashboardOverview } from "@pharmasetu/shared";
import { Router } from "express";
import { z } from "zod";
import { auditReq } from "../../lib/audit.js";
import { parse } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { paginate } from "../../lib/serialize.js";
import { requireTenant } from "../../middleware/auth.js";
import { getEntitlements } from "../../services/billing.service.js";
import { runRemindersForTenant } from "../../services/notification.service.js";
import { publicationMeta } from "../../services/publication.service.js";
import { evaluateReadiness, profileCompletion } from "../../services/readiness.service.js";
import { ensureWebsiteSettings, publicUrlFor, tenantFreshness } from "../../services/tenant-context.js";

export const overviewRouter = Router({ mergeParams: true });
const DAY = 86_400_000;

function toActivity(a: { id: string; action: string; entityType: string | null; entityId: string | null; summary: string; createdAt: Date; metadata?: unknown; user: { name: string } | null }): ActivityEntry {
  return { id: a.id, action: a.action, entityType: a.entityType, entityId: a.entityId, summary: a.summary, userName: a.user?.name ?? null, createdAt: a.createdAt.toISOString(), metadata: a.metadata };
}

overviewRouter.get("/dashboard", requireTenant("dashboard.view"), async (req, res) => {
  const tenantId = req.tenant!.id;
  await runRemindersForTenant(tenantId).catch(() => undefined);
  const { settings, last, freshness } = await tenantFreshness(tenantId);
  const now = new Date();
  const horizon = new Date(now.getTime() + settings.expiryAlertDays * DAY);

  const [byAvailability, archived, expiringSoon, expired, draftChanges, activity, pubs, cats, website, readiness, completion, ent] = await Promise.all([
    prisma.medicine.groupBy({ by: ["availability"], where: { tenantId, archivedAt: null }, _count: { _all: true } }),
    prisma.medicine.count({ where: { tenantId, archivedAt: { not: null } } }),
    prisma.medicine.count({ where: { tenantId, archivedAt: null, batches: { some: { quantity: { gt: 0 }, expiryDate: { gte: now, lte: horizon } } } } }),
    prisma.medicine.count({ where: { tenantId, archivedAt: null, batches: { some: { quantity: { gt: 0 }, expiryDate: { lt: now } } } } }),
    last ? prisma.medicine.count({ where: { tenantId, updatedAt: { gt: last.publishedAt } } }) : prisma.medicine.count({ where: { tenantId, archivedAt: null } }),
    prisma.auditLog.findMany({ where: { tenantId }, orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true } } } }),
    prisma.stockPublication.findMany({ where: { tenantId }, orderBy: { publishedAt: "desc" }, take: 12 }),
    prisma.medicine.groupBy({ by: ["categoryId"], where: { tenantId, archivedAt: null }, _count: { _all: true } }),
    ensureWebsiteSettings(tenantId),
    evaluateReadiness(tenantId),
    profileCompletion(tenantId),
    getEntitlements(tenantId),
  ]);
  const count = (a: string) => byAvailability.find((x) => x.availability === a)?._count._all ?? 0;
  const catNames = await prisma.medicineCategory.findMany({ where: { tenantId }, select: { id: true, name: true } });
  const t = await prisma.tenant.findUniqueOrThrow({ where: { id: tenantId } });

  const body: DashboardOverview = {
    tenant: { id: t.id, name: t.name, slug: t.slug, type: t.type, status: t.status, isDemo: t.isDemo },
    counts: {
      totalMedicines: count("IN_STOCK") + count("LOW_STOCK") + count("OUT_OF_STOCK"),
      inStock: count("IN_STOCK"),
      lowStock: count("LOW_STOCK"),
      outOfStock: count("OUT_OF_STOCK"),
      expiringSoon,
      expired,
      archived,
    },
    freshness,
    lastPublication: last ? publicationMeta(last) : null,
    draftChangesSinceLastPublication: draftChanges,
    profileCompletion: completion,
    readiness: { percent: readiness.percent, missing: readiness.items.filter((i) => i.applicable && !i.done).map((i) => i.label) },
    websitePublished: website.isPublished,
    publicUrl: publicUrlFor(t.slug),
    recentActivity: activity.map(toActivity),
    publicationHistory: pubs
      .reverse()
      .map((p) => ({ id: p.id, publishedAt: p.publishedAt.toISOString(), inStock: p.inStockCount, lowStock: p.lowStockCount, outOfStock: p.outOfStockCount, items: p.itemCount })),
    categoryBreakdown: cats
      .map((c) => ({ name: catNames.find((n) => n.id === c.categoryId)?.name ?? "Uncategorised", count: c._count._all }))
      .sort((a, b) => b.count - a.count),
    subscription: ent.plan ? { planName: ent.plan.name, status: ent.status, endsAt: ent.subscription?.endsAt?.toISOString() ?? null } : { planName: null, status: ent.status, endsAt: null },
  };
  res.json(body);
});

overviewRouter.get("/notifications", requireTenant("dashboard.view"), async (req, res) => {
  const items = await prisma.notification.findMany({ where: { tenantId: req.tenant!.id }, orderBy: { createdAt: "desc" }, take: 30 });
  res.json({ items, unread: items.filter((i) => !i.readAt).length });
});

overviewRouter.post("/notifications/read-all", requireTenant("dashboard.view"), async (req, res) => {
  await prisma.notification.updateMany({ where: { tenantId: req.tenant!.id, readAt: null }, data: { readAt: new Date() } });
  res.json({ ok: true });
});

overviewRouter.post("/notifications/:id/read", requireTenant("dashboard.view"), async (req, res) => {
  await prisma.notification.updateMany({ where: { id: String(req.params.id), tenantId: req.tenant!.id }, data: { readAt: new Date() } });
  res.json({ ok: true });
});

const activityQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  action: z.string().max(60).optional(),
  q: z.string().max(100).optional(),
});

overviewRouter.get("/activity", requireTenant("activity.view"), async (req, res) => {
  const q = parse(activityQuery, req.query);
  const where = {
    tenantId: req.tenant!.id,
    ...(q.action ? { action: { startsWith: q.action } } : {}),
    ...(q.q ? { summary: { contains: q.q, mode: "insensitive" as const } } : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { user: { select: { name: true } } } }),
  ]);
  res.json(paginate(rows.map(toActivity), total, q.page, q.pageSize));
});

overviewRouter.get("/inventory/transactions", requireTenant("medicines.read"), async (req, res) => {
  const q = parse(activityQuery.extend({ medicineId: z.string().optional() }), req.query);
  const where = { tenantId: req.tenant!.id, ...(q.medicineId ? { medicineId: q.medicineId } : {}) };
  const [total, rows] = await Promise.all([
    prisma.inventoryTransaction.count({ where }),
    prisma.inventoryTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
      include: { medicine: { select: { brandName: true, sku: true } } },
    }),
  ]);
  const userIds = [...new Set(rows.map((r) => r.userId).filter(Boolean))] as string[];
  const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true } });
  res.json(
    paginate(
      rows.map((r) => ({
        id: r.id,
        type: r.type,
        medicine: r.medicine,
        medicineId: r.medicineId,
        quantityBefore: r.quantityBefore,
        quantityAfter: r.quantityAfter,
        change: r.quantityAfter - r.quantityBefore,
        note: r.note,
        userName: users.find((u) => u.id === r.userId)?.name ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
      total,
      q.page,
      q.pageSize,
    ),
  );
});

overviewRouter.get("/compliance", requireTenant("dashboard.view"), async (req, res) => {
  res.json(await evaluateReadiness(req.tenant!.id));
});

overviewRouter.post("/compliance/counter-confirmation", requireTenant("profile.manage"), async (req, res) => {
  const { confirmed } = parse(z.object({ confirmed: z.boolean() }), req.body);
  await prisma.pharmacyProfile.update({
    where: { tenantId: req.tenant!.id },
    data: confirmed ? { counterDisplayConfirmedAt: new Date(), counterDisplayConfirmedById: req.user!.id } : { counterDisplayConfirmedAt: null, counterDisplayConfirmedById: null },
  });
  await auditReq(req, {
    action: confirmed ? "compliance.counter_confirmed" : "compliance.counter_unconfirmed",
    entityType: "PharmacyProfile",
    summary: confirmed ? "Owner confirmed the website URL / QR poster is displayed at the counter" : "Counter display confirmation withdrawn",
  });
  res.json(await evaluateReadiness(req.tenant!.id));
});

overviewRouter.get("/subscription", requireTenant("subscription.view"), async (req, res) => {
  const e = await getEntitlements(req.tenant!.id);
  const history = await prisma.subscription.findMany({ where: { tenantId: req.tenant!.id }, orderBy: { createdAt: "desc" }, include: { plan: true }, take: 10 });
  const plans = await prisma.subscriptionPlan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  const usage = {
    medicines: await prisma.medicine.count({ where: { tenantId: req.tenant!.id, archivedAt: null } }),
    staff: await prisma.tenantMembership.count({ where: { tenantId: req.tenant!.id, status: "ACTIVE", role: { key: "STAFF" } } }),
  };
  const planDto = (p: (typeof plans)[number]) => ({
    key: p.key, name: p.name, description: p.description, priceMonthlyInr: p.priceMonthlyInr.toFixed(2), priceYearlyInr: p.priceYearlyInr.toFixed(2),
    maxMedicines: p.maxMedicines, maxStaff: p.maxStaff, maxBranches: p.maxBranches, features: p.features,
  });
  res.json({
    status: e.status,
    restricted: e.restricted,
    limits: { maxMedicines: e.maxMedicines, maxStaff: e.maxStaff },
    features: e.features,
    usage,
    current: e.subscription
      ? { plan: planDto(e.subscription.plan), startsAt: e.subscription.startsAt.toISOString(), endsAt: e.subscription.endsAt?.toISOString() ?? null, graceEndsAt: e.subscription.graceEndsAt?.toISOString() ?? null, billingProvider: e.subscription.billingProvider }
      : null,
    history: history.map((h) => ({ id: h.id, plan: h.plan.name, status: h.status, startsAt: h.startsAt.toISOString(), endsAt: h.endsAt?.toISOString() ?? null, notes: h.notes })),
    plans: plans.map(planDto),
  });
});
