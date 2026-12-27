import {
  AVAILABILITY,
  computeFreshness,
  isThemeKey,
  ITEM_KINDS,
  leadSchema,
  type OpeningHours,
  type Paginated,
  type PublicMedicine,
  type PublicPharmacy,
  type PublicPriceListDoc,
} from "@pharmasetu/shared";
import { Router } from "express";
import { z } from "zod";
import { audit } from "../lib/audit.js";
import { notFound, parse } from "../lib/errors.js";
import { prisma, type Prisma } from "../lib/prisma.js";
import { iso, isoDate, money, paginate } from "../lib/serialize.js";
import { storage } from "../lib/storage.js";
import { leadLimiter } from "../middleware/security.js";
import { publicationMeta } from "../services/publication.service.js";
import { licenceTypeLabel } from "../services/platform.service.js";
import { posterPdf } from "../services/qr.service.js";
import { readGallery } from "../services/gallery.js";
import { ensureTenantSettings, publicUrlFor } from "../services/tenant-context.js";

export const publicRouter = Router();

/** Serialises a snapshot item for the public. Explicit allowlist; mode-dependent keys are omitted entirely. */
export function toPublicMedicine(
  i: Prisma.StockPublicationItemGetPayload<object>,
  pub: { hospitalDisclosure: boolean; showStockQuantity: boolean },
): PublicMedicine {
  const out: PublicMedicine = {
    slug: i.slug,
    sku: i.sku,
    brandName: i.brandName,
    genericName: i.genericName,
    manufacturer: i.manufacturer,
    category: i.categoryName,
    categorySlug: i.categorySlug,
    kind: i.kind,
    strength: i.strength,
    dosageForm: i.dosageForm,
    packSize: i.packSize,
    prescriptionRequired: i.prescriptionRequired,
    mrp: money(i.mrp)!,
    sellingPrice: money(i.sellingPrice),
    availability: i.availability,
    imageUrl: i.imageUrl,
  };
  if (pub.hospitalDisclosure) {
    out.ptr = money(i.ptr);
    out.ptc = money(i.ptc);
  }
  if (pub.showStockQuantity) out.stockQuantity = i.stockQuantity;
  return out;
}

/** Loads a tenant that is allowed to be shown publicly (published website, not suspended). */
async function loadPublicTenant(slug: string) {
  const t = await prisma.tenant.findUnique({
    where: { slug },
    include: { profile: true, website: true },
  });
  if (!t || t.status === "SUSPENDED" || !t.website?.isPublished) throw notFound("Pharmacy website not found");
  const latest = await prisma.stockPublication.findFirst({ where: { tenantId: t.id }, orderBy: { publishedAt: "desc" } });
  return { t, latest };
}

publicRouter.get("/pharmacies/:slug", async (req, res) => {
  const { t, latest } = await loadPublicTenant(String(req.params.slug));
  const settings = await ensureTenantSettings(t.id);
  const [licences, pharmacists, priceListCount, categories] = await Promise.all([
    prisma.pharmacyLicence.findMany({ where: { tenantId: t.id, isPublic: true }, orderBy: { createdAt: "asc" } }),
    prisma.pharmacist.findMany({ where: { tenantId: t.id, isPublic: true, isAppointed: true }, orderBy: { createdAt: "asc" } }),
    prisma.priceListDocument.count({ where: { tenantId: t.id, isPublic: true } }),
    latest
      ? prisma.stockPublicationItem.groupBy({ by: ["categoryName", "categorySlug"], where: { publicationId: latest.id, categorySlug: { not: null } }, _count: { _all: true }, orderBy: { categoryName: "asc" } })
      : Promise.resolve([]),
  ]);
  const p = t.profile;
  const w = t.website!;
  const body: PublicPharmacy = {
    slug: t.slug,
    name: p?.legalName ?? t.name,
    type: t.type,
    isDemo: t.isDemo,
    publicUrl: publicUrlFor(t.slug),
    indexable: !t.isDemo && w.allowIndexing,
    profile: {
      licenceHolderName: p?.licenceHolderName ?? null,
      addressLine1: p?.addressLine1 ?? null,
      addressLine2: p?.addressLine2 ?? null,
      city: p?.city ?? null,
      district: p?.district ?? null,
      state: p?.state ?? null,
      pincode: p?.pincode ?? null,
      phone: p?.phone ?? null,
      email: p?.email ?? null,
      whatsapp: p?.whatsapp ?? null,
      mapsUrl: p?.mapsUrl ?? null,
      about: p?.about ?? null,
      aboutHi: p?.aboutHi ?? null,
      openingHours: ((p?.openingHours as OpeningHours | null) ?? []) as OpeningHours,
      logoUrl: p?.logoUrl ?? null,
    },
    website: {
      primaryColor: w.primaryColor,
      secondaryColor: w.secondaryColor,
      heroHeading: w.heroHeading,
      heroHeadingHi: w.heroHeadingHi,
      heroDescription: w.heroDescription,
      heroDescriptionHi: w.heroDescriptionHi,
      coverImageUrl: w.coverImageUrl,
      theme: isThemeKey(w.theme) ? w.theme : "classic",
      tagline: w.tagline,
      taglineHi: w.taglineHi,
      gallery: readGallery(w.gallery),
      seoTitle: w.seoTitle,
      seoDescription: w.seoDescription,
    },
    // Licence document files are never referenced here — only the published text fields.
    licences: await Promise.all(
      licences.map(async (l) => ({
        licenceType: l.licenceType,
        licenceTypeLabel: await licenceTypeLabel(l.licenceType),
        licenceNumber: l.licenceNumber,
        holderName: l.holderName,
        issuingAuthority: l.issuingAuthority,
        issueDate: isoDate(l.issueDate),
        validUntil: isoDate(l.validUntil),
        premisesAddress: l.premisesAddress,
      })),
    ),
    // Photographs are shown only when a publication authorisation has been recorded.
    pharmacists: pharmacists.map((ph) => ({
      fullName: ph.fullName,
      registrationNumber: ph.registrationNumber,
      stateCouncil: ph.stateCouncil,
      qualification: ph.qualification,
      photoUrl: ph.photoConsentAt ? ph.photoUrl : null,
    })),
    publication: latest ? publicationMeta(latest) : null,
    freshness: computeFreshness(latest?.publishedAt ?? null, new Date(), settings.publishCycleDays, settings.dueSoonDays),
    categories: categories.map((c) => ({ name: c.categoryName!, slug: c.categorySlug!, count: c._count._all })),
    priceListCount,
  };
  res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
  res.json(body);
});

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().max(80).optional(),
  availability: z.enum(AVAILABILITY).optional(),
  manufacturer: z.string().max(160).optional(),
  dosageForm: z.string().max(40).optional(),
  rx: z.enum(["true", "false"]).optional(),
  kind: z.enum(ITEM_KINDS).optional(),
  sort: z.enum(["name", "price_asc", "price_desc"]).default("name"),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
});

publicRouter.get("/pharmacies/:slug/medicines", async (req, res) => {
  const q = parse(listQuery, req.query);
  const { latest } = await loadPublicTenant(String(req.params.slug));
  if (!latest) {
    res.json({ ...paginate([], 0, 1, q.pageSize), facets: { manufacturers: [], dosageForms: [] }, publication: null });
    return;
  }
  const where: Prisma.StockPublicationItemWhereInput = { publicationId: latest.id };
  if (q.q)
    where.OR = [
      { brandName: { contains: q.q, mode: "insensitive" } },
      { genericName: { contains: q.q, mode: "insensitive" } },
      { manufacturer: { contains: q.q, mode: "insensitive" } },
    ];
  if (q.category) where.categorySlug = q.category;
  if (q.availability) where.availability = q.availability;
  if (q.manufacturer) where.manufacturer = q.manufacturer;
  if (q.dosageForm) where.dosageForm = q.dosageForm;
  if (q.kind) where.kind = q.kind;
  if (q.rx) where.prescriptionRequired = q.rx === "true";
  const orderBy: Prisma.StockPublicationItemOrderByWithRelationInput[] =
    q.sort === "price_asc" ? [{ mrp: "asc" }] : q.sort === "price_desc" ? [{ mrp: "desc" }] : [{ brandName: "asc" }];
  const [total, items, manufacturers, forms] = await Promise.all([
    prisma.stockPublicationItem.count({ where }),
    prisma.stockPublicationItem.findMany({ where, orderBy: [...orderBy, { slug: "asc" }], skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    prisma.stockPublicationItem.findMany({ where: { publicationId: latest.id, manufacturer: { not: null } }, distinct: ["manufacturer"], select: { manufacturer: true }, orderBy: { manufacturer: "asc" } }),
    prisma.stockPublicationItem.findMany({ where: { publicationId: latest.id, dosageForm: { not: null } }, distinct: ["dosageForm"], select: { dosageForm: true }, orderBy: { dosageForm: "asc" } }),
  ]);
  const body: Paginated<PublicMedicine> & Record<string, unknown> = {
    ...paginate(items.map((i) => toPublicMedicine(i, latest)), total, q.page, q.pageSize),
    facets: { manufacturers: manufacturers.map((m) => m.manufacturer), dosageForms: forms.map((f) => f.dosageForm) },
    publication: publicationMeta(latest),
  };
  res.setHeader("Cache-Control", "public, max-age=30, stale-while-revalidate=120");
  res.json(body);
});

publicRouter.get("/pharmacies/:slug/medicines/:medicineSlug", async (req, res) => {
  const { latest } = await loadPublicTenant(String(req.params.slug));
  if (!latest) throw notFound("Medicine not found");
  const item = await prisma.stockPublicationItem.findUnique({ where: { publicationId_slug: { publicationId: latest.id, slug: String(req.params.medicineSlug) } } });
  if (!item) throw notFound("Medicine not found in the latest published stock");
  const related = item.genericName
    ? await prisma.stockPublicationItem.findMany({
        where: { publicationId: latest.id, genericName: { equals: item.genericName, mode: "insensitive" }, NOT: { id: item.id } },
        orderBy: { brandName: "asc" },
        take: 6,
      })
    : [];
  // Other items from the same category, so every product page can suggest something (no medical recommendation implied).
  const sameCategory = item.categorySlug
    ? await prisma.stockPublicationItem.findMany({
        where: { publicationId: latest.id, categorySlug: item.categorySlug, NOT: { id: { in: [item.id, ...related.map((r) => r.id)] } }, availability: { not: "OUT_OF_STOCK" } },
        orderBy: { brandName: "asc" },
        take: 8,
      })
    : [];
  res.json({
    item: toPublicMedicine(item, latest),
    related: related.map((r) => toPublicMedicine(r, latest)),
    sameCategory: sameCategory.map((r) => toPublicMedicine(r, latest)),
    publication: publicationMeta(latest),
  });
});

publicRouter.get("/pharmacies/:slug/price-list", async (req, res) => {
  const q = parse(z.object({ q: z.string().trim().max(100).optional(), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(200).default(50) }), req.query);
  const { t, latest } = await loadPublicTenant(String(req.params.slug));
  const docs = await prisma.priceListDocument.findMany({ where: { tenantId: t.id, isPublic: true }, orderBy: [{ effectiveDate: "desc" }, { createdAt: "desc" }] });
  const documents: PublicPriceListDoc[] = docs
    .filter((d) => d.fileKey.startsWith("public/"))
    .map((d) => ({ id: d.id, title: d.title, manufacturer: d.manufacturer, effectiveDate: isoDate(d.effectiveDate), fileUrl: storage.publicUrl(d.fileKey), fileName: d.fileName, mimeType: d.mimeType, uploadedAt: iso(d.createdAt)! }));
  let prices: Paginated<PublicMedicine> | null = null;
  if (latest?.hospitalDisclosure) {
    const where: Prisma.StockPublicationItemWhereInput = {
      publicationId: latest.id,
      ...(q.q ? { OR: [{ brandName: { contains: q.q, mode: "insensitive" } }, { genericName: { contains: q.q, mode: "insensitive" } }, { manufacturer: { contains: q.q, mode: "insensitive" } }] } : {}),
    };
    const [total, items] = await Promise.all([
      prisma.stockPublicationItem.count({ where }),
      prisma.stockPublicationItem.findMany({ where, orderBy: [{ manufacturer: "asc" }, { brandName: "asc" }], skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    ]);
    prices = paginate(items.map((i) => toPublicMedicine(i, latest)), total, q.page, q.pageSize);
  }
  res.json({ documents, hospitalDisclosure: Boolean(latest?.hospitalDisclosure), publication: latest ? publicationMeta(latest) : null, prices });
});

/** Only genuine, published, non-demo, indexing-enabled pharmacies appear in the sitemap. */
/** Sample counter poster for the marketing site. Only fictional demo pharmacies, never real tenants. */
publicRouter.get("/pharmacies/:slug/sample-poster.pdf", async (req, res) => {
  const { t } = await loadPublicTenant(String(req.params.slug));
  if (!t.isDemo) throw notFound("Sample posters are only available for demo pharmacies");
  const p = t.profile;
  const pdf = await posterPdf({
    slug: t.slug,
    name: p?.legalName ?? t.name,
    phone: p?.phone ?? null,
    address: p ? [p.addressLine1, p.addressLine2, p.city, p.state, p.pincode].filter(Boolean).join(", ") : null,
    logoUrl: p?.logoUrl ?? null,
    primaryColor: t.website!.primaryColor,
    secondaryColor: t.website!.secondaryColor,
    isDemo: true,
  });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="sample-counter-poster-${t.slug}.pdf"`);
  res.setHeader("Cache-Control", "public, max-age=600");
  res.send(pdf);
});

publicRouter.get("/sitemap", async (_req, res) => {
  const tenants = await prisma.tenant.findMany({
    where: { isDemo: false, status: { not: "SUSPENDED" }, website: { isPublished: true, allowIndexing: true } },
    select: { slug: true, updatedAt: true, publications: { orderBy: { publishedAt: "desc" }, take: 1, select: { publishedAt: true } } },
  });
  res.json({ items: tenants.map((t) => ({ slug: t.slug, lastModified: (t.publications[0]?.publishedAt ?? t.updatedAt).toISOString() })) });
});

/** Future-ready host → tenant resolution for subdomains/custom domains (verified mappings only). */
publicRouter.get("/resolve-host", async (req, res) => {
  const host = String(req.query.host ?? "").toLowerCase().replace(/:\d+$/, "").slice(0, 253);
  const m = host ? await prisma.domainMapping.findUnique({ where: { hostname: host }, include: { tenant: { select: { slug: true, status: true } } } }) : null;
  if (!m || m.status !== "VERIFIED" || m.tenant.status === "SUSPENDED") throw notFound("Unknown host");
  res.json({ slug: m.tenant.slug });
});

publicRouter.get("/plans", async (_req, res) => {
  const plans = await prisma.subscriptionPlan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  res.json({
    items: plans.map((p) => ({
      key: p.key, name: p.name, description: p.description, priceMonthlyInr: p.priceMonthlyInr.toFixed(2), priceYearlyInr: p.priceYearlyInr.toFixed(2),
      maxMedicines: p.maxMedicines, maxStaff: p.maxStaff, maxBranches: p.maxBranches, features: p.features,
    })),
  });
});

publicRouter.get("/demo-pharmacies", async (_req, res) => {
  const rows = await prisma.tenant.findMany({ where: { isDemo: true, status: { not: "SUSPENDED" }, website: { isPublished: true } }, select: { slug: true, name: true, type: true }, orderBy: { createdAt: "asc" } });
  res.json({ items: rows });
});

publicRouter.post("/leads", leadLimiter, async (req, res) => {
  const data = parse(leadSchema, req.body);
  if (data.website) {
    res.status(201).json({ ok: true }); // honeypot filled → silently drop
    return;
  }
  const lead = await prisma.leadRequest.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
      pharmacyName: data.pharmacyName,
      city: data.city,
      pharmacyType: data.pharmacyType ?? null,
      message: data.message,
      district: data.district,
      preferredLanguage: data.preferredLanguage ?? null,
      source: data.source,
      consentAt: new Date(), // schema guarantees consent === true
      details: data.details ? { ...data.details } : undefined,
      ip: req.ip,
    },
  });
  await audit({ action: "lead.created", entityType: "LeadRequest", entityId: lead.id, summary: `${data.source === "preview" ? "Website preview request" : "Demo request"} from ${data.name}${data.pharmacyName ? ` (${data.pharmacyName})` : ""}`, ip: req.ip });
  res.status(201).json({ ok: true });
});
