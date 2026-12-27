import { priceListSchema, publicationCreateSchema } from "@pharmasetu/shared";
import { Router } from "express";
import { z } from "zod";
import { auditReq } from "../../lib/audit.js";
import { notFound, parse } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { iso, isoDate, money, paginate } from "../../lib/serialize.js";
import { makeKey, storage } from "../../lib/storage.js";
import { requireTenant } from "../../middleware/auth.js";
import { requireFile, uploadSingle } from "../../middleware/upload.js";
import { previewPublication, publicationMeta, publishStock } from "../../services/publication.service.js";
import { posterPdf, qrPng, qrSvg, qrTargetUrl } from "../../services/qr.service.js";
import { ensureTenantSettings, ensureWebsiteSettings, tenantFreshness } from "../../services/tenant-context.js";

export const publishingRouter = Router({ mergeParams: true });

// ── Stock publications ─────────────────────────────────────────────────────
publishingRouter.get("/publications", requireTenant("medicines.read"), async (req, res) => {
  const { freshness, settings } = await tenantFreshness(req.tenant!.id);
  const rows = await prisma.stockPublication.findMany({ where: { tenantId: req.tenant!.id }, orderBy: { publishedAt: "desc" }, take: 52 });
  res.json({
    freshness,
    cycleDays: settings.publishCycleDays,
    dueSoonDays: settings.dueSoonDays,
    canPublish: req.membership!.permissions.has("stock.publish"),
    items: rows.map((p) => ({ ...publicationMeta(p), publishedByName: p.publishedByName, note: p.note })),
  });
});

publishingRouter.get("/publications/preview", requireTenant("stock.prepare"), async (req, res) => {
  res.json(await previewPublication(req.tenant!.id));
});

publishingRouter.post("/publications", requireTenant("stock.publish"), async (req, res) => {
  const { note } = parse(publicationCreateSchema, req.body);
  const p = await publishStock(req, req.tenant!.id, note);
  const { freshness } = await tenantFreshness(req.tenant!.id);
  res.status(201).json({ publication: publicationMeta(p), freshness });
});

publishingRouter.get("/publications/:id", requireTenant("medicines.read"), async (req, res) => {
  const q = parse(z.object({ page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(200).default(50), q: z.string().max(100).optional() }), req.query);
  const p = await prisma.stockPublication.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!p) throw notFound("Publication not found");
  const where = { publicationId: p.id, ...(q.q ? { OR: [{ brandName: { contains: q.q, mode: "insensitive" as const } }, { genericName: { contains: q.q, mode: "insensitive" as const } }] } : {}) };
  const [total, items] = await Promise.all([
    prisma.stockPublicationItem.count({ where }),
    prisma.stockPublicationItem.findMany({ where, orderBy: { brandName: "asc" }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
  ]);
  res.json({
    publication: { ...publicationMeta(p), publishedByName: p.publishedByName, note: p.note },
    ...paginate(
      items.map((i) => ({
        sku: i.sku, brandName: i.brandName, genericName: i.genericName, manufacturer: i.manufacturer, category: i.categoryName, strength: i.strength,
        packSize: i.packSize, mrp: money(i.mrp), sellingPrice: money(i.sellingPrice), ptr: money(i.ptr), ptc: money(i.ptc), stockQuantity: i.stockQuantity, availability: i.availability,
      })),
      total,
      q.page,
      q.pageSize,
    ),
  });
});

// ── Manufacturer price lists ───────────────────────────────────────────────
const priceListDto = (d: Awaited<ReturnType<typeof prisma.priceListDocument.findFirstOrThrow>>) => ({
  id: d.id,
  title: d.title,
  manufacturer: d.manufacturer,
  effectiveDate: isoDate(d.effectiveDate),
  fileName: d.fileName,
  mimeType: d.mimeType,
  sizeBytes: d.sizeBytes,
  isPublic: d.isPublic,
  fileUrl: d.fileKey.startsWith("public/") ? storage.publicUrl(d.fileKey) : null,
  createdAt: iso(d.createdAt),
});

publishingRouter.get("/price-lists", requireTenant("dashboard.view"), async (req, res) => {
  const rows = await prisma.priceListDocument.findMany({ where: { tenantId: req.tenant!.id }, orderBy: { createdAt: "desc" } });
  res.json({ items: rows.map(priceListDto) });
});

publishingRouter.post("/price-lists", requireTenant("pricelists.manage"), uploadSingle("pricelist"), async (req, res) => {
  const meta = parse(priceListSchema, req.body);
  const sniff = requireFile(req.file, ["pdf", "png", "jpg", "xlsx"]);
  // Manufacturer price lists are meant for public display, so they live in public storage.
  const key = makeKey("public", req.tenant!.id, "price-lists", sniff.ext);
  await storage.put(key, req.file!.buffer, sniff.mime);
  const d = await prisma.priceListDocument.create({
    data: {
      tenantId: req.tenant!.id,
      title: meta.title,
      manufacturer: meta.manufacturer,
      effectiveDate: meta.effectiveDate,
      isPublic: meta.isPublic,
      fileKey: key,
      fileName: req.file!.originalname.replace(/[^\w.\- ()]/g, "_").slice(0, 120),
      mimeType: sniff.mime,
      sizeBytes: req.file!.size,
      uploadedById: req.user!.id,
    },
  });
  await auditReq(req, { action: "pricelist.uploaded", entityType: "PriceListDocument", entityId: d.id, summary: `Price list "${d.title}" uploaded` });
  res.status(201).json(priceListDto(d));
});

publishingRouter.put("/price-lists/:id", requireTenant("pricelists.manage"), async (req, res) => {
  const meta = parse(priceListSchema, req.body);
  const existing = await prisma.priceListDocument.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Price list not found");
  const d = await prisma.priceListDocument.update({ where: { id: existing.id }, data: meta });
  await auditReq(req, { action: "pricelist.updated", entityType: "PriceListDocument", entityId: d.id, summary: `Price list "${d.title}" updated` });
  res.json(priceListDto(d));
});

publishingRouter.delete("/price-lists/:id", requireTenant("pricelists.manage"), async (req, res) => {
  const existing = await prisma.priceListDocument.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Price list not found");
  await prisma.priceListDocument.delete({ where: { id: existing.id } });
  if (!existing.fileKey.includes("/demo/")) await storage.delete(existing.fileKey).catch(() => undefined);
  await auditReq(req, { action: "pricelist.deleted", entityType: "PriceListDocument", entityId: existing.id, summary: `Price list "${existing.title}" removed` });
  res.json({ ok: true });
});

// ── QR code & poster ───────────────────────────────────────────────────────
async function markQrGenerated(tenantId: string) {
  const s = await ensureTenantSettings(tenantId);
  if (!s.qrGeneratedAt) await prisma.tenantSettings.update({ where: { tenantId }, data: { qrGeneratedAt: new Date() } });
}

publishingRouter.get("/qr", requireTenant("dashboard.view"), async (req, res) => {
  const s = await ensureTenantSettings(req.tenant!.id);
  res.json({ url: qrTargetUrl(req.tenant!.slug), qrGeneratedAt: iso(s.qrGeneratedAt), svg: await qrSvg(req.tenant!.slug) });
});

publishingRouter.get("/qr.png", requireTenant("dashboard.view"), async (req, res) => {
  const size = Math.min(2048, Math.max(256, Number(req.query.size) || 1024));
  const png = await qrPng(req.tenant!.slug, size);
  await markQrGenerated(req.tenant!.id);
  await auditReq(req, { action: "qr.downloaded", entityType: "Tenant", summary: "QR code downloaded (PNG)" });
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Content-Disposition", `attachment; filename="${req.tenant!.slug}-qr.png"`);
  res.send(png);
});

publishingRouter.get("/qr.svg", requireTenant("dashboard.view"), async (req, res) => {
  const svg = await qrSvg(req.tenant!.slug);
  await markQrGenerated(req.tenant!.id);
  await auditReq(req, { action: "qr.downloaded", entityType: "Tenant", summary: "QR code downloaded (SVG)" });
  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Content-Disposition", `attachment; filename="${req.tenant!.slug}-qr.svg"`);
  res.send(svg);
});

publishingRouter.get("/qr/poster.pdf", requireTenant("dashboard.view"), async (req, res) => {
  const [profile, website] = await Promise.all([
    prisma.pharmacyProfile.findUnique({ where: { tenantId: req.tenant!.id } }),
    ensureWebsiteSettings(req.tenant!.id),
  ]);
  const address = profile ? [profile.addressLine1, profile.addressLine2, profile.city, profile.state, profile.pincode].filter(Boolean).join(", ") : null;
  const pdf = await posterPdf({
    slug: req.tenant!.slug,
    name: profile?.legalName ?? req.tenant!.name,
    phone: profile?.phone ?? null,
    address,
    logoUrl: profile?.logoUrl ?? null,
    primaryColor: website.primaryColor,
    secondaryColor: website.secondaryColor,
    isDemo: req.tenant!.isDemo,
  });
  await markQrGenerated(req.tenant!.id);
  await auditReq(req, { action: "qr.poster_downloaded", entityType: "Tenant", summary: "Counter poster downloaded (PDF)" });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${req.tenant!.slug}-counter-poster.pdf"`);
  res.send(pdf);
});
