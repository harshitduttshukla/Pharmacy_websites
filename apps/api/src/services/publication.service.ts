import type { Request } from "express";
import { auditReq } from "../lib/audit.js";
import { badRequest } from "../lib/errors.js";
import { prisma, type Prisma, type Tx } from "../lib/prisma.js";
import { money } from "../lib/serialize.js";
import { disclosureFlags, ensureTenantSettings, latestPublication } from "./tenant-context.js";

type Flags = ReturnType<typeof disclosureFlags>;

/**
 * THE public allowlist. A snapshot item is built field-by-field from this function only.
 * - purchasePrice, batches, suppliers, thresholds, internal ids beyond the medicine id are never copied.
 * - PTR/PTC are copied only in hospital disclosure mode.
 * - Quantities are copied only when the pharmacy chose to publish them.
 */
export function toSnapshotItem(
  m: Prisma.MedicineGetPayload<{ include: { category: true } }>,
  flags: Flags,
): Omit<Prisma.StockPublicationItemCreateManyInput, "publicationId" | "tenantId"> {
  return {
    medicineId: m.id,
    sku: m.sku,
    slug: m.slug,
    brandName: m.brandName,
    genericName: m.genericName,
    manufacturer: m.manufacturer,
    categoryName: m.category?.name ?? null,
    categorySlug: m.category?.slug ?? null,
    kind: m.kind,
    strength: m.strength,
    dosageForm: m.dosageForm,
    packSize: m.packSize,
    prescriptionRequired: m.prescriptionRequired,
    mrp: m.mrp,
    sellingPrice: flags.showSellingPrice ? m.sellingPrice : null,
    ptr: flags.hospitalDisclosure ? m.ptr : null,
    ptc: flags.hospitalDisclosure ? m.ptc : null,
    stockQuantity: flags.showStockQuantity ? m.stockQuantity : null,
    availability: m.availability,
    imageUrl: m.imageUrl,
  };
}

export async function loadDraft(db: Tx | typeof prisma, tenantId: string) {
  const tenant = await db.tenant.findUniqueOrThrow({ where: { id: tenantId } });
  const settings = await ensureTenantSettings(tenantId, db);
  const flags = disclosureFlags(tenant.type, settings);
  const medicines = await db.medicine.findMany({
    where: { tenantId, archivedAt: null, isPublic: true },
    include: { category: true },
    orderBy: [{ brandName: "asc" }, { sku: "asc" }],
  });
  const items = medicines.map((m) => toSnapshotItem(m, flags));
  return { tenant, settings, flags, items };
}

export function counts(items: { availability: string }[]) {
  return {
    itemCount: items.length,
    inStockCount: items.filter((i) => i.availability === "IN_STOCK").length,
    lowStockCount: items.filter((i) => i.availability === "LOW_STOCK").length,
    outOfStockCount: items.filter((i) => i.availability === "OUT_OF_STOCK").length,
  };
}

const dec = (v: unknown) => (v === null || v === undefined ? null : typeof v === "object" && v && "toFixed" in v ? (v as { toFixed: (n: number) => string }).toFixed(2) : String(v));

/** Draft-vs-published preview: exactly what the public will see once confirmed, plus a change summary. */
export async function previewPublication(tenantId: string) {
  const { flags, items, settings } = await loadDraft(prisma, tenantId);
  const last = await latestPublication(tenantId);
  const lastItems = last ? await prisma.stockPublicationItem.findMany({ where: { publicationId: last.id } }) : [];
  const prevBySku = new Map(lastItems.map((i) => [i.sku, i]));
  const nextSkus = new Set(items.map((i) => i.sku));

  const added: string[] = [];
  const changed: { sku: string; brandName: string; changes: { field: string; from: string | number | null; to: string | number | null }[] }[] = [];
  for (const it of items) {
    const prev = prevBySku.get(it.sku);
    if (!prev) {
      added.push(`${it.brandName} (${it.sku})`);
      continue;
    }
    const diffs: { field: string; from: string | number | null; to: string | number | null }[] = [];
    const cmp = (field: string, a: unknown, b: unknown) => {
      const x = dec(a), y = dec(b);
      if (x !== y) diffs.push({ field, from: x, to: y });
    };
    cmp("availability", prev.availability, it.availability);
    cmp("mrp", prev.mrp, it.mrp);
    cmp("sellingPrice", prev.sellingPrice, it.sellingPrice);
    cmp("ptr", prev.ptr, it.ptr);
    cmp("ptc", prev.ptc, it.ptc);
    cmp("stockQuantity", prev.stockQuantity, it.stockQuantity);
    cmp("brandName", prev.brandName, it.brandName);
    if (diffs.length) changed.push({ sku: it.sku, brandName: it.brandName, changes: diffs });
  }
  const removed = lastItems.filter((i) => !nextSkus.has(i.sku)).map((i) => `${i.brandName} (${i.sku})`);

  return {
    flags,
    cycleDays: settings.publishCycleDays,
    counts: counts(items),
    lastPublishedAt: last?.publishedAt.toISOString() ?? null,
    diff: { added, removed, changed, unchangedCount: items.length - added.length - changed.length },
    items: items.map((i) => ({
      sku: i.sku,
      slug: i.slug,
      brandName: i.brandName,
      genericName: i.genericName,
      manufacturer: i.manufacturer,
      category: i.categoryName,
      kind: i.kind,
      strength: i.strength,
      dosageForm: i.dosageForm,
      packSize: i.packSize,
      prescriptionRequired: i.prescriptionRequired,
      mrp: dec(i.mrp),
      sellingPrice: dec(i.sellingPrice),
      ...(flags.hospitalDisclosure ? { ptr: dec(i.ptr), ptc: dec(i.ptc) } : {}),
      ...(flags.showStockQuantity ? { stockQuantity: i.stockQuantity } : {}),
      availability: i.availability,
    })),
  };
}

/**
 * Creates an immutable snapshot. The *only* code path that advances "last published".
 * A per-tenant advisory lock serialises concurrent publish clicks.
 */
export async function publishStock(req: Request, tenantId: string, note: string | null) {
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"publish:" + tenantId}))`;
      const { flags, items } = await loadDraft(tx, tenantId);
      if (items.length === 0) throw badRequest("There are no public medicines to publish. Add medicines or mark them public first.");
      const c = counts(items);
      const publication = await tx.stockPublication.create({
        data: {
          tenantId,
          publishedById: req.user!.id,
          publishedByName: req.user!.name,
          note,
          ...c,
          hospitalDisclosure: flags.hospitalDisclosure,
          showStockQuantity: flags.showStockQuantity,
          showSellingPrice: flags.showSellingPrice,
        },
      });
      await tx.stockPublicationItem.createMany({ data: items.map((i) => ({ ...i, publicationId: publication.id, tenantId })) });
      await tx.notification.updateMany({
        where: { tenantId, readAt: null, type: { in: ["STOCK_DUE", "STOCK_OVERDUE"] } },
        data: { readAt: new Date() },
      });
      await auditReq(
        req,
        {
          action: "stock.published",
          entityType: "StockPublication",
          entityId: publication.id,
          summary: `Published stock update with ${c.itemCount} items (${c.inStockCount} in stock, ${c.lowStockCount} low, ${c.outOfStockCount} out)`,
          metadata: { ...c, ...flags, note },
        },
        tx,
      );
      return publication;
    },
    { timeout: 30_000 },
  );
}

export function publicationMeta(p: { id: string; publishedAt: Date; itemCount: number; inStockCount: number; lowStockCount: number; outOfStockCount: number; hospitalDisclosure: boolean; showStockQuantity: boolean }) {
  return {
    id: p.id,
    publishedAt: p.publishedAt.toISOString(),
    itemCount: p.itemCount,
    inStockCount: p.inStockCount,
    lowStockCount: p.lowStockCount,
    outOfStockCount: p.outOfStockCount,
    hospitalDisclosure: p.hospitalDisclosure,
    showStockQuantity: p.showStockQuantity,
  };
}

export { money };
