import { computeAvailability, slugify, type MedicineParsed } from "@pharmasetu/shared";
import { conflict, notFound } from "../lib/errors.js";
import { prisma, type InventoryTxnType, type Prisma, type Tx } from "../lib/prisma.js";
import { iso, isoDate, money } from "../lib/serialize.js";

export const medicineInclude = {
  category: { select: { id: true, name: true, slug: true } },
  batches: { orderBy: [{ expiryDate: "asc" as const }], take: 5 },
} satisfies Prisma.MedicineInclude;

type MedicineWithRels = Prisma.MedicineGetPayload<{ include: typeof medicineInclude }>;

/** Dashboard (authenticated, same-tenant) representation. Includes private fields such as purchase price. */
export function toMedicineDto(m: MedicineWithRels) {
  const nextBatch = m.batches.find((b) => b.quantity > 0) ?? m.batches[0] ?? null;
  return {
    id: m.id,
    sku: m.sku,
    slug: m.slug,
    brandName: m.brandName,
    genericName: m.genericName,
    manufacturer: m.manufacturer,
    categoryId: m.categoryId,
    category: m.category ? { id: m.category.id, name: m.category.name, slug: m.category.slug } : null,
    kind: m.kind,
    strength: m.strength,
    dosageForm: m.dosageForm,
    packSize: m.packSize,
    prescriptionRequired: m.prescriptionRequired,
    mrp: money(m.mrp)!,
    sellingPrice: money(m.sellingPrice),
    purchasePrice: money(m.purchasePrice),
    ptr: money(m.ptr),
    ptc: money(m.ptc),
    stockQuantity: m.stockQuantity,
    lowStockThreshold: m.lowStockThreshold,
    availability: m.availability,
    imageUrl: m.imageUrl,
    isPublic: m.isPublic,
    archivedAt: iso(m.archivedAt),
    batchNumber: nextBatch?.batchNumber ?? null,
    expiryDate: isoDate(nextBatch?.expiryDate),
    batches: m.batches.map((b) => ({
      id: b.id,
      batchNumber: b.batchNumber,
      expiryDate: isoDate(b.expiryDate),
      quantity: b.quantity,
      purchasePrice: money(b.purchasePrice),
      supplierName: b.supplierName,
    })),
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  };
}

export async function uniqueSlug(db: Tx | typeof prisma, tenantId: string, base: string, excludeId?: string) {
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const clash = await db.medicine.findFirst({ where: { tenantId, slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) }, select: { id: true } });
    if (!clash) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export const medicineSlugBase = (brandName: string, strength: string | null | undefined, sku: string) =>
  slugify(`${brandName} ${strength ?? ""} ${sku}`, 90);

/** Normalised identity used to warn about likely duplicates that have different SKUs. */
export const duplicateKey = (brand: string, strength?: string | null, pack?: string | null) =>
  [brand, strength ?? "", pack ?? ""].map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, "")).join("|");

export async function findPotentialDuplicates(tenantId: string, input: { brandName: string; strength?: string | null; packSize?: string | null }, excludeId?: string) {
  const candidates = await prisma.medicine.findMany({
    where: { tenantId, archivedAt: null, brandName: { equals: input.brandName, mode: "insensitive" }, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    select: { id: true, sku: true, brandName: true, strength: true, packSize: true },
    take: 20,
  });
  const key = duplicateKey(input.brandName, input.strength, input.packSize);
  return candidates.filter((c) => duplicateKey(c.brandName, c.strength, c.packSize) === key);
}

export async function recordTxn(
  db: Tx,
  data: { tenantId: string; medicineId: string; type: InventoryTxnType; before: number; after: number; note?: string | null; userId?: string | null; importJobId?: string | null },
) {
  if (data.before === data.after && data.type !== "INITIAL") return;
  await db.inventoryTransaction.create({
    data: {
      tenantId: data.tenantId,
      medicineId: data.medicineId,
      type: data.type,
      quantityBefore: data.before,
      quantityAfter: data.after,
      note: data.note ?? null,
      userId: data.userId ?? null,
      importJobId: data.importJobId ?? null,
    },
  });
}

export async function createMedicine(tenantId: string, input: MedicineParsed, userId: string, db: Tx) {
  const existing = await db.medicine.findUnique({ where: { tenantId_sku: { tenantId, sku: input.sku } }, select: { id: true } });
  if (existing) throw conflict(`A medicine with SKU "${input.sku}" already exists`, { fieldErrors: { sku: "SKU already exists" } });
  if (input.categoryId) await assertCategory(db, tenantId, input.categoryId);
  const slug = await uniqueSlug(db, tenantId, medicineSlugBase(input.brandName, input.strength, input.sku));
  const m = await db.medicine.create({
    data: {
      tenantId,
      sku: input.sku,
      slug,
      brandName: input.brandName,
      genericName: input.genericName,
      manufacturer: input.manufacturer,
      categoryId: input.categoryId,
      kind: input.kind,
      strength: input.strength,
      dosageForm: input.dosageForm,
      packSize: input.packSize,
      prescriptionRequired: input.prescriptionRequired,
      mrp: input.mrp,
      sellingPrice: input.sellingPrice,
      purchasePrice: input.purchasePrice,
      ptr: input.ptr,
      ptc: input.ptc,
      stockQuantity: input.stockQuantity,
      lowStockThreshold: input.lowStockThreshold,
      availability: computeAvailability(input.stockQuantity, input.lowStockThreshold),
      isPublic: input.isPublic,
    },
  });
  if (input.batchNumber) {
    await db.inventoryBatch.create({
      data: { tenantId, medicineId: m.id, batchNumber: input.batchNumber, expiryDate: input.expiryDate, quantity: input.stockQuantity, purchasePrice: input.purchasePrice },
    });
  }
  await recordTxn(db, { tenantId, medicineId: m.id, type: "INITIAL", before: 0, after: input.stockQuantity, note: "Medicine created", userId });
  return m;
}

export async function updateMedicine(
  tenantId: string,
  id: string,
  input: Partial<MedicineParsed> & { stockNote?: string | null },
  userId: string,
  db: Tx,
  txnType: InventoryTxnType = "ADJUSTMENT",
  importJobId?: string,
) {
  const current = await db.medicine.findFirst({ where: { id, tenantId } });
  if (!current) throw notFound("Medicine not found");
  if (input.sku && input.sku !== current.sku) {
    const clash = await db.medicine.findUnique({ where: { tenantId_sku: { tenantId, sku: input.sku } }, select: { id: true } });
    if (clash) throw conflict(`A medicine with SKU "${input.sku}" already exists`, { fieldErrors: { sku: "SKU already exists" } });
  }
  if (input.categoryId) await assertCategory(db, tenantId, input.categoryId);

  const brandName = input.brandName ?? current.brandName;
  const strength = input.strength !== undefined ? input.strength : current.strength;
  const sku = input.sku ?? current.sku;
  const stock = input.stockQuantity ?? current.stockQuantity;
  const threshold = input.lowStockThreshold ?? current.lowStockThreshold;
  const slugChanged = brandName !== current.brandName || strength !== current.strength || sku !== current.sku;

  const data: Prisma.MedicineUncheckedUpdateInput = {
    availability: computeAvailability(stock, threshold),
  };
  const assignable = [
    "sku", "brandName", "genericName", "manufacturer", "categoryId", "kind", "strength", "dosageForm", "packSize",
    "prescriptionRequired", "mrp", "sellingPrice", "purchasePrice", "ptr", "ptc", "stockQuantity", "lowStockThreshold", "isPublic",
  ] as const;
  for (const k of assignable) if (input[k] !== undefined) (data as Record<string, unknown>)[k] = input[k];
  if (slugChanged) data.slug = await uniqueSlug(db, tenantId, medicineSlugBase(brandName, strength, sku), id);

  const updated = await db.medicine.update({ where: { id }, data });
  if (input.batchNumber) {
    await db.inventoryBatch.upsert({
      where: { medicineId_batchNumber: { medicineId: id, batchNumber: input.batchNumber } },
      create: { tenantId, medicineId: id, batchNumber: input.batchNumber, expiryDate: input.expiryDate ?? null, quantity: stock, purchasePrice: input.purchasePrice ?? current.purchasePrice },
      update: { ...(input.expiryDate !== undefined ? { expiryDate: input.expiryDate } : {}), quantity: stock },
    });
  }
  await recordTxn(db, { tenantId, medicineId: id, type: txnType, before: current.stockQuantity, after: stock, note: input.stockNote, userId, importJobId });
  return { before: current, after: updated };
}

async function assertCategory(db: Tx, tenantId: string, categoryId: string) {
  const c = await db.medicineCategory.findFirst({ where: { id: categoryId, tenantId }, select: { id: true } });
  if (!c) throw notFound("Category not found");
}
