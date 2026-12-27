import { randomBytes } from "node:crypto";
import {
  galleryCaptionSchema,
  GRANTABLE_STAFF_PERMISSIONS,
  isHospitalType,
  licenceSchema,
  MAX_GALLERY_IMAGES,
  pharmacistSchema,
  photoConsentSchema,
  profileSchema,
  staffInviteSchema,
  staffUpdateSchema,
  tenantSettingsSchema,
  websiteSettingsSchema,
} from "@pharmasetu/shared";
import { Router, type Request } from "express";
import { auditReq } from "../../lib/audit.js";
import { badRequest, conflict, forbidden, HttpError, notFound, parse } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { iso, isoDate } from "../../lib/serialize.js";
import { keyFromPublicUrl, makeKey, storage } from "../../lib/storage.js";
import { requireTenant } from "../../middleware/auth.js";
import { requireFile, uploadSingle } from "../../middleware/upload.js";
import { hashPassword } from "../../services/auth.service.js";
import { FEATURE, getEntitlements } from "../../services/billing.service.js";
import { getLicenceTypes } from "../../services/platform.service.js";
import { galleryJson, readGallery } from "../../services/gallery.js";
import { ensureTenantSettings, ensureWebsiteSettings, publicUrlFor } from "../../services/tenant-context.js";

export const profileRouter = Router({ mergeParams: true });

async function saveImage(req: Request, folder: string) {
  const sniff = requireFile(req.file, ["png", "jpg", "webp"]);
  const key = makeKey("public", req.tenant!.id, folder, sniff.ext);
  await storage.put(key, req.file!.buffer, sniff.mime);
  return storage.publicUrl(key);
}
async function deleteOld(url: string | null | undefined) {
  const key = keyFromPublicUrl(url);
  if (key && !key.includes("/demo/")) await storage.delete(key).catch(() => undefined);
}

// ── Profile ────────────────────────────────────────────────────────────────
profileRouter.get("/profile", requireTenant("dashboard.view"), async (req, res) => {
  const profile = await prisma.pharmacyProfile.upsert({
    where: { tenantId: req.tenant!.id },
    create: { tenantId: req.tenant!.id, legalName: req.tenant!.name },
    update: {},
  });
  res.json({ ...profile, publicUrl: publicUrlFor(req.tenant!.slug), tenantType: req.tenant!.type, licenceTypes: await getLicenceTypes() });
});

profileRouter.put("/profile", requireTenant("profile.manage"), async (req, res) => {
  const data = parse(profileSchema, req.body);
  const profile = await prisma.pharmacyProfile.upsert({
    where: { tenantId: req.tenant!.id },
    create: { tenantId: req.tenant!.id, ...data },
    update: data,
  });
  if (data.legalName !== req.tenant!.name) await prisma.tenant.update({ where: { id: req.tenant!.id }, data: { name: data.legalName } });
  await auditReq(req, { action: "profile.updated", entityType: "PharmacyProfile", entityId: profile.id, summary: "Pharmacy profile updated" });
  res.json(profile);
});

profileRouter.post("/profile/logo", requireTenant("profile.manage"), uploadSingle("image"), async (req, res) => {
  const current = await prisma.pharmacyProfile.findUnique({ where: { tenantId: req.tenant!.id } });
  const url = await saveImage(req, "logos");
  await prisma.pharmacyProfile.update({ where: { tenantId: req.tenant!.id }, data: { logoUrl: url } });
  await deleteOld(current?.logoUrl);
  await auditReq(req, { action: "profile.logo_updated", entityType: "PharmacyProfile", summary: "Logo updated" });
  res.json({ logoUrl: url });
});

profileRouter.delete("/profile/logo", requireTenant("profile.manage"), async (req, res) => {
  const current = await prisma.pharmacyProfile.findUnique({ where: { tenantId: req.tenant!.id } });
  await prisma.pharmacyProfile.update({ where: { tenantId: req.tenant!.id }, data: { logoUrl: null } });
  await deleteOld(current?.logoUrl);
  res.json({ ok: true });
});

// ── Licences ───────────────────────────────────────────────────────────────
const licenceDto = (l: Awaited<ReturnType<typeof prisma.pharmacyLicence.findFirstOrThrow>>) => ({
  id: l.id,
  licenceType: l.licenceType,
  licenceNumber: l.licenceNumber,
  holderName: l.holderName,
  issuingAuthority: l.issuingAuthority,
  issueDate: isoDate(l.issueDate),
  validUntil: isoDate(l.validUntil),
  premisesAddress: l.premisesAddress,
  isPublic: l.isPublic,
  hasDocument: Boolean(l.documentKey),
  documentName: l.documentName,
  createdAt: iso(l.createdAt),
  updatedAt: iso(l.updatedAt),
});

profileRouter.get("/licences", requireTenant("dashboard.view"), async (req, res) => {
  const rows = await prisma.pharmacyLicence.findMany({ where: { tenantId: req.tenant!.id }, orderBy: { createdAt: "asc" } });
  res.json({ items: rows.map(licenceDto), licenceTypes: await getLicenceTypes() });
});

async function validateLicenceType(key: string) {
  const types = await getLicenceTypes();
  if (!types.some((t) => t.key === key)) throw new HttpError(400, "Choose a valid licence type", "VALIDATION_ERROR", { fieldErrors: { licenceType: "Invalid licence type" } });
}

profileRouter.post("/licences", requireTenant("profile.manage"), async (req, res) => {
  const data = parse(licenceSchema, req.body);
  await validateLicenceType(data.licenceType);
  if (data.validUntil && data.issueDate && data.validUntil < data.issueDate) throw badRequest("Validity date must be after issue date");
  const l = await prisma.pharmacyLicence.create({ data: { ...data, tenantId: req.tenant!.id } });
  await auditReq(req, { action: "licence.created", entityType: "PharmacyLicence", entityId: l.id, summary: `Licence ${l.licenceNumber} added` });
  res.status(201).json(licenceDto(l));
});

profileRouter.put("/licences/:id", requireTenant("profile.manage"), async (req, res) => {
  const data = parse(licenceSchema, req.body);
  await validateLicenceType(data.licenceType);
  const existing = await prisma.pharmacyLicence.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Licence not found");
  const l = await prisma.pharmacyLicence.update({ where: { id: existing.id }, data });
  await auditReq(req, { action: "licence.updated", entityType: "PharmacyLicence", entityId: l.id, summary: `Licence ${l.licenceNumber} updated` });
  res.json(licenceDto(l));
});

profileRouter.delete("/licences/:id", requireTenant("profile.manage"), async (req, res) => {
  const existing = await prisma.pharmacyLicence.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Licence not found");
  await prisma.pharmacyLicence.delete({ where: { id: existing.id } });
  if (existing.documentKey) await storage.delete(existing.documentKey).catch(() => undefined);
  await auditReq(req, { action: "licence.deleted", entityType: "PharmacyLicence", entityId: existing.id, summary: `Licence ${existing.licenceNumber} removed` });
  res.json({ ok: true });
});

/** Licence scans are stored PRIVATELY and only streamed to members of the same tenant. */
profileRouter.post("/licences/:id/document", requireTenant("profile.manage"), uploadSingle("document"), async (req, res) => {
  const existing = await prisma.pharmacyLicence.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Licence not found");
  const sniff = requireFile(req.file, ["pdf", "png", "jpg"]);
  const key = makeKey("private", req.tenant!.id, "licences", sniff.ext);
  await storage.put(key, req.file!.buffer, sniff.mime);
  await prisma.pharmacyLicence.update({ where: { id: existing.id }, data: { documentKey: key, documentName: req.file!.originalname.slice(0, 120), documentMime: sniff.mime } });
  if (existing.documentKey) await storage.delete(existing.documentKey).catch(() => undefined);
  await auditReq(req, { action: "licence.document_uploaded", entityType: "PharmacyLicence", entityId: existing.id, summary: `Document attached to licence ${existing.licenceNumber}` });
  res.json({ ok: true });
});

profileRouter.get("/licences/:id/document", requireTenant("profile.manage"), async (req, res) => {
  const l = await prisma.pharmacyLicence.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!l?.documentKey) throw notFound("No document attached");
  const buf = await storage.get(l.documentKey);
  res.setHeader("Content-Type", l.documentMime ?? "application/octet-stream");
  res.setHeader("Content-Disposition", `attachment; filename="${(l.documentName ?? "licence").replace(/[^\w.\- ]/g, "_")}"`);
  res.setHeader("Cache-Control", "private, no-store");
  res.send(buf);
});

// ── Pharmacists ────────────────────────────────────────────────────────────
profileRouter.get("/pharmacists", requireTenant("dashboard.view"), async (req, res) => {
  const rows = await prisma.pharmacist.findMany({ where: { tenantId: req.tenant!.id }, orderBy: [{ isAppointed: "desc" }, { createdAt: "asc" }] });
  res.json({ items: rows });
});

profileRouter.post("/pharmacists", requireTenant("profile.manage"), async (req, res) => {
  const data = parse(pharmacistSchema, req.body);
  const p = await prisma.pharmacist.create({ data: { ...data, tenantId: req.tenant!.id } });
  await auditReq(req, { action: "pharmacist.created", entityType: "Pharmacist", entityId: p.id, summary: `Pharmacist ${p.fullName} added` });
  res.status(201).json(p);
});

profileRouter.put("/pharmacists/:id", requireTenant("profile.manage"), async (req, res) => {
  const data = parse(pharmacistSchema, req.body);
  const existing = await prisma.pharmacist.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Pharmacist not found");
  const p = await prisma.pharmacist.update({ where: { id: existing.id }, data });
  await auditReq(req, { action: "pharmacist.updated", entityType: "Pharmacist", entityId: p.id, summary: `Pharmacist ${p.fullName} updated` });
  res.json(p);
});

profileRouter.delete("/pharmacists/:id", requireTenant("profile.manage"), async (req, res) => {
  const existing = await prisma.pharmacist.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Pharmacist not found");
  await prisma.pharmacist.delete({ where: { id: existing.id } });
  await deleteOld(existing.photoUrl);
  await auditReq(req, { action: "pharmacist.deleted", entityType: "Pharmacist", entityId: existing.id, summary: `Pharmacist ${existing.fullName} removed` });
  res.json({ ok: true });
});

profileRouter.post("/pharmacists/:id/photo", requireTenant("profile.manage"), uploadSingle("image"), async (req, res) => {
  const existing = await prisma.pharmacist.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Pharmacist not found");
  const url = await saveImage(req, "pharmacists");
  // A new photo needs a fresh publication authorisation.
  const p = await prisma.pharmacist.update({ where: { id: existing.id }, data: { photoUrl: url, photoConsentAt: null, photoConsentNote: null, photoConsentRecordedBy: null } });
  await deleteOld(existing.photoUrl);
  await auditReq(req, { action: "pharmacist.photo_uploaded", entityType: "Pharmacist", entityId: p.id, summary: `Photo uploaded for ${p.fullName}` });
  res.json(p);
});

profileRouter.post("/pharmacists/:id/photo-consent", requireTenant("profile.manage"), async (req, res) => {
  const { consentGiven, note } = parse(photoConsentSchema, req.body);
  const existing = await prisma.pharmacist.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Pharmacist not found");
  const p = await prisma.pharmacist.update({
    where: { id: existing.id },
    data: consentGiven
      ? { photoConsentAt: new Date(), photoConsentNote: note, photoConsentRecordedBy: req.user!.name }
      : { photoConsentAt: null, photoConsentNote: note, photoConsentRecordedBy: req.user!.name },
  });
  await auditReq(req, {
    action: consentGiven ? "pharmacist.photo_consent_recorded" : "pharmacist.photo_consent_withdrawn",
    entityType: "Pharmacist",
    entityId: p.id,
    summary: `${consentGiven ? "Recorded" : "Withdrew"} photo publication authorisation for ${p.fullName}`,
    metadata: { note },
  });
  res.json(p);
});

// ── Settings (disclosure & reminders) ──────────────────────────────────────
profileRouter.get("/settings", requireTenant("dashboard.view"), async (req, res) => {
  res.json({ ...(await ensureTenantSettings(req.tenant!.id)), tenantType: req.tenant!.type });
});

profileRouter.put("/settings", requireTenant("settings.manage"), async (req, res) => {
  const data = parse(tenantSettingsSchema, req.body);
  if (data.hospitalDisclosureEnabled && !isHospitalType(req.tenant!.type)) {
    throw badRequest("Hospital price disclosure mode is available only for hospital and inpatient pharmacies.");
  }
  if (data.hospitalDisclosureEnabled) {
    const ent = await getEntitlements(req.tenant!.id);
    if (ent.plan && !ent.features.includes(FEATURE.HOSPITAL_MODE)) throw new HttpError(402, "Hospital disclosure mode is not included in your plan.", "PLAN_LIMIT");
  }
  if (data.dueSoonDays >= data.publishCycleDays) throw badRequest("'Due soon' window must be shorter than the publication cycle.");
  const s = await prisma.tenantSettings.upsert({ where: { tenantId: req.tenant!.id }, create: { tenantId: req.tenant!.id, ...data }, update: data });
  await auditReq(req, { action: "settings.updated", entityType: "TenantSettings", entityId: s.id, summary: "Disclosure & reminder settings updated", metadata: data });
  res.json(s);
});

// ── Website customisation ──────────────────────────────────────────────────
profileRouter.get("/website", requireTenant("dashboard.view"), async (req, res) => {
  const w = await ensureWebsiteSettings(req.tenant!.id);
  res.json({ ...w, gallery: readGallery(w.gallery), publicUrl: publicUrlFor(req.tenant!.slug), isDemo: req.tenant!.isDemo, tenantType: req.tenant!.type });
});

profileRouter.put("/website", requireTenant("website.manage"), async (req, res) => {
  const data = parse(websiteSettingsSchema, req.body);
  const before = await ensureWebsiteSettings(req.tenant!.id);
  const w = await prisma.websiteSettings.update({
    where: { tenantId: req.tenant!.id },
    data: { ...data, publishedAt: data.isPublished && !before.isPublished ? new Date() : before.publishedAt },
  });
  await auditReq(req, {
    action: "website.updated",
    entityType: "WebsiteSettings",
    entityId: w.id,
    summary: before.isPublished !== w.isPublished ? (w.isPublished ? "Public website switched on" : "Public website switched off") : "Website customisation saved",
  });
  res.json({ ...w, gallery: readGallery(w.gallery) });
});

profileRouter.post("/website/cover", requireTenant("website.manage"), uploadSingle("image"), async (req, res) => {
  const before = await ensureWebsiteSettings(req.tenant!.id);
  const url = await saveImage(req, "covers");
  await prisma.websiteSettings.update({ where: { tenantId: req.tenant!.id }, data: { coverImageUrl: url } });
  await deleteOld(before.coverImageUrl);
  await auditReq(req, { action: "website.cover_updated", entityType: "WebsiteSettings", summary: "Cover image updated" });
  res.json({ coverImageUrl: url });
});

profileRouter.delete("/website/cover", requireTenant("website.manage"), async (req, res) => {
  const before = await ensureWebsiteSettings(req.tenant!.id);
  await prisma.websiteSettings.update({ where: { tenantId: req.tenant!.id }, data: { coverImageUrl: null } });
  await deleteOld(before.coverImageUrl);
  res.json({ ok: true });
});

// ── Store photo gallery ────────────────────────────────────────────────────
profileRouter.post("/website/gallery", requireTenant("website.manage"), uploadSingle("image"), async (req, res) => {
  const w = await ensureWebsiteSettings(req.tenant!.id);
  const gallery = readGallery(w.gallery);
  if (gallery.length >= MAX_GALLERY_IMAGES) throw badRequest(`You can add up to ${MAX_GALLERY_IMAGES} store photos. Remove one first.`);
  const captions = parse(galleryCaptionSchema, req.body ?? {});
  const url = await saveImage(req, "gallery");
  const item = { id: randomBytes(6).toString("hex"), url, caption: captions.caption ?? null, captionHi: captions.captionHi ?? null };
  await prisma.websiteSettings.update({ where: { tenantId: req.tenant!.id }, data: { gallery: galleryJson([...gallery, item]) } });
  await auditReq(req, { action: "website.gallery_added", entityType: "WebsiteSettings", entityId: w.id, summary: "Store photo added" });
  res.status(201).json({ gallery: [...gallery, item] });
});

profileRouter.put("/website/gallery/:imageId", requireTenant("website.manage"), async (req, res) => {
  const w = await ensureWebsiteSettings(req.tenant!.id);
  const gallery = readGallery(w.gallery);
  const idx = gallery.findIndex((g) => g.id === String(req.params.imageId));
  if (idx < 0) throw notFound("Photo not found");
  const captions = parse(galleryCaptionSchema, req.body ?? {});
  gallery[idx] = { ...gallery[idx]!, caption: captions.caption ?? null, captionHi: captions.captionHi ?? null };
  await prisma.websiteSettings.update({ where: { tenantId: req.tenant!.id }, data: { gallery: galleryJson(gallery) } });
  res.json({ gallery });
});

profileRouter.delete("/website/gallery/:imageId", requireTenant("website.manage"), async (req, res) => {
  const w = await ensureWebsiteSettings(req.tenant!.id);
  const gallery = readGallery(w.gallery);
  const item = gallery.find((g) => g.id === String(req.params.imageId));
  if (!item) throw notFound("Photo not found");
  const next = gallery.filter((g) => g.id !== item.id);
  await prisma.websiteSettings.update({ where: { tenantId: req.tenant!.id }, data: { gallery: galleryJson(next) } });
  await deleteOld(item.url);
  await auditReq(req, { action: "website.gallery_removed", entityType: "WebsiteSettings", entityId: w.id, summary: "Store photo removed" });
  res.json({ gallery: next });
});

// ── Staff ──────────────────────────────────────────────────────────────────
profileRouter.get("/staff", requireTenant("staff.manage"), async (req, res) => {
  const rows = await prisma.tenantMembership.findMany({
    where: { tenantId: req.tenant!.id },
    include: { user: { select: { id: true, name: true, email: true, lastLoginAt: true, isDemo: true } }, role: true, extraPermissions: true },
    orderBy: { createdAt: "asc" },
  });
  const ent = await getEntitlements(req.tenant!.id);
  res.json({
    maxStaff: ent.maxStaff,
    items: rows.map((m) => ({
      membershipId: m.id,
      user: { ...m.user, lastLoginAt: iso(m.user.lastLoginAt) },
      role: m.role.key,
      status: m.status,
      canPublish: m.role.key === "OWNER" || m.extraPermissions.some((p) => p.key === "stock.publish"),
      canManagePriceLists: m.role.key === "OWNER" || m.extraPermissions.some((p) => p.key === "pricelists.manage"),
      createdAt: iso(m.createdAt),
    })),
  });
});

async function grantPermissions(membershipId: string, canPublish?: boolean, canManagePriceLists?: boolean) {
  const wanted: Record<string, boolean | undefined> = { "stock.publish": canPublish, "pricelists.manage": canManagePriceLists };
  for (const key of GRANTABLE_STAFF_PERMISSIONS) {
    if (wanted[key] === undefined) continue;
    const perm = await prisma.permission.findUniqueOrThrow({ where: { key } });
    await prisma.tenantMembership.update({
      where: { id: membershipId },
      data: { extraPermissions: wanted[key] ? { connect: { id: perm.id } } : { disconnect: { id: perm.id } } },
    });
  }
}

profileRouter.post("/staff", requireTenant("staff.manage"), async (req, res) => {
  if (req.user!.isDemo) throw forbidden("Staff invitations are disabled for demo accounts.");
  const data = parse(staffInviteSchema, req.body);
  const ent = await getEntitlements(req.tenant!.id);
  if (!ent.features.includes(FEATURE.STAFF_ACCOUNTS)) throw new HttpError(402, "Staff accounts are not included in your current plan.", "PLAN_LIMIT");
  const staffCount = await prisma.tenantMembership.count({ where: { tenantId: req.tenant!.id, status: "ACTIVE", role: { key: "STAFF" } } });
  if (ent.maxStaff > 0 && staffCount >= ent.maxStaff) throw new HttpError(402, `Your plan allows up to ${ent.maxStaff} staff account(s).`, "PLAN_LIMIT");

  let user = await prisma.user.findUnique({ where: { email: data.email } });
  let temporaryPassword: string | null = null;
  if (user?.isPlatformAdmin) throw conflict("This email belongs to a platform administrator.");
  if (!user) {
    temporaryPassword = `Ps-${randomBytes(6).toString("base64url")}9a`;
    user = await prisma.user.create({ data: { email: data.email, name: data.name, passwordHash: await hashPassword(temporaryPassword) } });
  }
  const existing = await prisma.tenantMembership.findUnique({ where: { tenantId_userId: { tenantId: req.tenant!.id, userId: user.id } } });
  if (existing?.status === "ACTIVE") throw conflict("This person is already a member of your pharmacy.");
  const staffRole = await prisma.role.findUniqueOrThrow({ where: { key: "STAFF" } });
  const m = existing
    ? await prisma.tenantMembership.update({ where: { id: existing.id }, data: { status: "ACTIVE", roleId: staffRole.id } })
    : await prisma.tenantMembership.create({ data: { tenantId: req.tenant!.id, userId: user.id, roleId: staffRole.id } });
  await grantPermissions(m.id, data.canPublish, data.canManagePriceLists);
  await auditReq(req, { action: "staff.invited", entityType: "TenantMembership", entityId: m.id, summary: `Staff member ${data.email} added`, metadata: { canPublish: data.canPublish } });
  res.status(201).json({ membershipId: m.id, temporaryPassword });
});

profileRouter.put("/staff/:membershipId", requireTenant("staff.manage"), async (req, res) => {
  const data = parse(staffUpdateSchema, req.body);
  const m = await prisma.tenantMembership.findFirst({ where: { id: String(req.params.membershipId), tenantId: req.tenant!.id }, include: { role: true } });
  if (!m) throw notFound("Staff member not found");
  if (m.role.key === "OWNER") throw forbidden("Owner access cannot be changed here.");
  if (data.status) await prisma.tenantMembership.update({ where: { id: m.id }, data: { status: data.status } });
  await grantPermissions(m.id, data.canPublish, data.canManagePriceLists);
  if (data.status === "REVOKED") {
    // Revoke live sessions only if the user has no other active pharmacy.
    const others = await prisma.tenantMembership.count({ where: { userId: m.userId, status: "ACTIVE" } });
    if (others === 0) await prisma.refreshSession.updateMany({ where: { userId: m.userId, revokedAt: null }, data: { revokedAt: new Date(), revokeReason: "membership_revoked" } });
  }
  await auditReq(req, { action: "staff.updated", entityType: "TenantMembership", entityId: m.id, summary: `Staff access updated`, metadata: data });
  res.json({ ok: true });
});
