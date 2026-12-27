import {
  bulkMedicineSchema,
  categorySchema,
  computeAvailability,
  IMPORT_FIELDS,
  medicineListQuery,
  medicineSchema,
  medicineUpdateSchema,
  slugify,
  stockAdjustSchema,
  suggestMapping,
} from "@pharmasetu/shared";
import ExcelJS from "exceljs";
import { Router } from "express";
import { z } from "zod";
import { auditReq } from "../../lib/audit.js";
import { badRequest, conflict, notFound, parse } from "../../lib/errors.js";
import { prisma, type Prisma } from "../../lib/prisma.js";
import { iso, money, paginate } from "../../lib/serialize.js";
import { keyFromPublicUrl, makeKey, storage } from "../../lib/storage.js";
import { requireTenant } from "../../middleware/auth.js";
import { requireFile, uploadSingle } from "../../middleware/upload.js";
import { assertFeature, assertMedicineCapacity, FEATURE } from "../../services/billing.service.js";
import {
  analyseImport,
  buildTemplateWorkbook,
  commitImport,
  parseSpreadsheet,
  safeCell,
  TEMPLATE_COLUMNS,
} from "../../services/import.service.js";
import {
  createMedicine,
  findPotentialDuplicates,
  medicineInclude,
  recordTxn,
  toMedicineDto,
  updateMedicine,
} from "../../services/medicine.service.js";
import { ensureTenantSettings } from "../../services/tenant-context.js";

export const inventoryRouter = Router({ mergeParams: true });
const DAY = 86_400_000;

// ── Categories ─────────────────────────────────────────────────────────────
inventoryRouter.get("/categories", requireTenant("medicines.read"), async (req, res) => {
  const rows = await prisma.medicineCategory.findMany({
    where: { tenantId: req.tenant!.id },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { medicines: { where: { archivedAt: null } } } } },
  });
  res.json({ items: rows.map((c) => ({ id: c.id, name: c.name, nameHi: c.nameHi, slug: c.slug, sortOrder: c.sortOrder, medicineCount: c._count.medicines })) });
});

inventoryRouter.post("/categories", requireTenant("medicines.write"), async (req, res) => {
  const data = parse(categorySchema, req.body);
  const c = await prisma.medicineCategory.create({ data: { ...data, tenantId: req.tenant!.id, slug: slugify(data.name, 60) } });
  await auditReq(req, { action: "category.created", entityType: "MedicineCategory", entityId: c.id, summary: `Category "${c.name}" created` });
  res.status(201).json(c);
});

inventoryRouter.put("/categories/:id", requireTenant("medicines.write"), async (req, res) => {
  const data = parse(categorySchema, req.body);
  const existing = await prisma.medicineCategory.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Category not found");
  const c = await prisma.medicineCategory.update({ where: { id: existing.id }, data: { ...data, slug: slugify(data.name, 60) } });
  await auditReq(req, { action: "category.updated", entityType: "MedicineCategory", entityId: c.id, summary: `Category "${c.name}" updated` });
  res.json(c);
});

inventoryRouter.delete("/categories/:id", requireTenant("medicines.write"), async (req, res) => {
  const existing = await prisma.medicineCategory.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!existing) throw notFound("Category not found");
  await prisma.medicineCategory.delete({ where: { id: existing.id } }); // medicines keep existing (categoryId → NULL)
  await auditReq(req, { action: "category.deleted", entityType: "MedicineCategory", entityId: existing.id, summary: `Category "${existing.name}" deleted` });
  res.json({ ok: true });
});

// ── Medicines ──────────────────────────────────────────────────────────────
function listWhere(tenantId: string, q: z.infer<typeof medicineListQuery>, expiryDays: number): Prisma.MedicineWhereInput {
  const where: Prisma.MedicineWhereInput = { tenantId };
  if (q.status === "active") where.archivedAt = null;
  if (q.status === "archived") where.archivedAt = { not: null };
  if (q.q) {
    where.OR = [
      { brandName: { contains: q.q, mode: "insensitive" } },
      { genericName: { contains: q.q, mode: "insensitive" } },
      { manufacturer: { contains: q.q, mode: "insensitive" } },
      { sku: { contains: q.q, mode: "insensitive" } },
    ];
  }
  if (q.categoryId) where.categoryId = q.categoryId === "none" ? null : q.categoryId;
  if (q.availability) where.availability = q.availability;
  if (q.manufacturer) where.manufacturer = q.manufacturer;
  if (q.dosageForm) where.dosageForm = q.dosageForm;
  if (q.kind) where.kind = q.kind;
  if (q.rx) where.prescriptionRequired = q.rx === "true";
  if (q.expiring === "true") where.batches = { some: { quantity: { gt: 0 }, expiryDate: { lte: new Date(Date.now() + expiryDays * DAY) } } };
  return where;
}

inventoryRouter.get("/medicines", requireTenant("medicines.read"), async (req, res) => {
  const q = parse(medicineListQuery, req.query);
  const settings = await ensureTenantSettings(req.tenant!.id);
  const where = listWhere(req.tenant!.id, q, settings.expiryAlertDays);
  const [total, rows] = await Promise.all([
    prisma.medicine.count({ where }),
    prisma.medicine.findMany({
      where,
      include: medicineInclude,
      orderBy: [{ [q.sort]: q.dir }, { id: "asc" }],
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
  ]);
  res.json(paginate(rows.map(toMedicineDto), total, q.page, q.pageSize));
});

inventoryRouter.get("/medicines/facets", requireTenant("medicines.read"), async (req, res) => {
  const tenantId = req.tenant!.id;
  const [manufacturers, forms] = await Promise.all([
    prisma.medicine.findMany({ where: { tenantId, manufacturer: { not: null } }, distinct: ["manufacturer"], select: { manufacturer: true }, orderBy: { manufacturer: "asc" } }),
    prisma.medicine.findMany({ where: { tenantId, dosageForm: { not: null } }, distinct: ["dosageForm"], select: { dosageForm: true }, orderBy: { dosageForm: "asc" } }),
  ]);
  res.json({ manufacturers: manufacturers.map((m) => m.manufacturer), dosageForms: forms.map((f) => f.dosageForm) });
});

inventoryRouter.get("/medicines/duplicates", requireTenant("medicines.read"), async (req, res) => {
  const q = parse(z.object({ brandName: z.string().min(1).max(160), strength: z.string().max(80).optional(), packSize: z.string().max(80).optional(), excludeId: z.string().optional() }), req.query);
  res.json({ items: await findPotentialDuplicates(req.tenant!.id, q, q.excludeId) });
});

inventoryRouter.get("/medicines/:id", requireTenant("medicines.read"), async (req, res) => {
  const m = await prisma.medicine.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id }, include: { ...medicineInclude, batches: { orderBy: { expiryDate: "asc" } } } });
  if (!m) throw notFound("Medicine not found");
  res.json(toMedicineDto(m));
});

inventoryRouter.post("/medicines", requireTenant("medicines.write"), async (req, res) => {
  const data = parse(medicineSchema, req.body);
  if (data.sellingPrice && Number(data.sellingPrice) > Number(data.mrp)) throw badRequest("Selling price cannot exceed MRP", { fieldErrors: { sellingPrice: "Cannot exceed MRP" } });
  await assertMedicineCapacity(req.tenant!.id, 1);
  const m = await prisma.$transaction(async (tx) => {
    const created = await createMedicine(req.tenant!.id, data, req.user!.id, tx);
    await auditReq(req, { action: "medicine.created", entityType: "Medicine", entityId: created.id, summary: `Added ${created.brandName} (${created.sku}), stock ${created.stockQuantity}` }, tx);
    return created;
  });
  const full = await prisma.medicine.findUniqueOrThrow({ where: { id: m.id }, include: medicineInclude });
  res.status(201).json(toMedicineDto(full));
});

inventoryRouter.put("/medicines/:id", requireTenant("medicines.write"), async (req, res) => {
  const data = parse(medicineUpdateSchema, req.body);
  const { before, after } = await prisma.$transaction(async (tx) => {
    const r = await updateMedicine(req.tenant!.id, String(req.params.id), data, req.user!.id, tx);
    const mrp = r.after.mrp, sp = r.after.sellingPrice;
    if (sp && sp.greaterThan(mrp)) throw badRequest("Selling price cannot exceed MRP", { fieldErrors: { sellingPrice: "Cannot exceed MRP" } });
    const changes: string[] = [];
    if (r.before.stockQuantity !== r.after.stockQuantity) changes.push(`stock ${r.before.stockQuantity} → ${r.after.stockQuantity}`);
    if (!r.before.mrp.equals(r.after.mrp)) changes.push(`MRP ${money(r.before.mrp)} → ${money(r.after.mrp)}`);
    await auditReq(req, { action: "medicine.updated", entityType: "Medicine", entityId: r.after.id, summary: `Updated ${r.after.brandName}${changes.length ? ` (${changes.join(", ")})` : ""}` }, tx);
    return r;
  });
  void before;
  const full = await prisma.medicine.findUniqueOrThrow({ where: { id: after.id }, include: medicineInclude });
  res.json(toMedicineDto(full));
});

inventoryRouter.post("/medicines/:id/stock", requireTenant("medicines.write"), async (req, res) => {
  const data = parse(stockAdjustSchema, req.body);
  const result = await prisma.$transaction(async (tx) => {
    const m = await tx.medicine.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
    if (!m) throw notFound("Medicine not found");
    const next = data.mode === "SET" ? data.quantity : m.stockQuantity + data.quantity;
    if (next < 0) throw badRequest("Stock cannot go below zero");
    const updated = await tx.medicine.update({ where: { id: m.id }, data: { stockQuantity: next, availability: computeAvailability(next, m.lowStockThreshold) } });
    await recordTxn(tx, { tenantId: m.tenantId, medicineId: m.id, type: "ADJUSTMENT", before: m.stockQuantity, after: next, note: data.note, userId: req.user!.id });
    await auditReq(req, { action: "medicine.stock_adjusted", entityType: "Medicine", entityId: m.id, summary: `Stock for ${m.brandName}: ${m.stockQuantity} → ${next}` }, tx);
    return updated;
  });
  const full = await prisma.medicine.findUniqueOrThrow({ where: { id: result.id }, include: medicineInclude });
  res.json(toMedicineDto(full));
});

for (const [action, archived] of [["archive", true], ["restore", false]] as const) {
  inventoryRouter.post(`/medicines/:id/${action}`, requireTenant("medicines.write"), async (req, res) => {
    const m = await prisma.medicine.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
    if (!m) throw notFound("Medicine not found");
    if (!archived) await assertMedicineCapacity(req.tenant!.id, 1);
    await prisma.medicine.update({ where: { id: m.id }, data: { archivedAt: archived ? new Date() : null } });
    await auditReq(req, { action: `medicine.${action}d`, entityType: "Medicine", entityId: m.id, summary: `${archived ? "Archived" : "Restored"} ${m.brandName} (${m.sku})` });
    res.json({ ok: true });
  });
}

inventoryRouter.post("/medicines/bulk", requireTenant("medicines.write"), async (req, res) => {
  const body = parse(bulkMedicineSchema, req.body);
  const tenantId = req.tenant!.id;
  const affected = await prisma.$transaction(async (tx) => {
    if (body.action === "setStock") {
      const ids = body.items.map((i) => i.id);
      const rows = await tx.medicine.findMany({ where: { tenantId, id: { in: ids } } });
      if (rows.length !== ids.length) throw notFound("One or more medicines were not found");
      for (const it of body.items) {
        const m = rows.find((r) => r.id === it.id)!;
        await tx.medicine.update({ where: { id: m.id }, data: { stockQuantity: it.stockQuantity, availability: computeAvailability(it.stockQuantity, m.lowStockThreshold) } });
        await recordTxn(tx, { tenantId, medicineId: m.id, type: "BULK_UPDATE", before: m.stockQuantity, after: it.stockQuantity, note: body.note, userId: req.user!.id });
      }
      await auditReq(req, { action: "medicine.bulk_stock", entityType: "Medicine", summary: `Bulk stock update for ${rows.length} medicine(s)` }, tx);
      return rows.length;
    }
    // Every other bulk action is scoped by tenantId so foreign ids are silently ignored (never touched).
    const where = { tenantId, id: { in: body.ids } };
    let r: { count: number };
    if (body.action === "archive") r = await tx.medicine.updateMany({ where, data: { archivedAt: new Date() } });
    else if (body.action === "restore") r = await tx.medicine.updateMany({ where, data: { archivedAt: null } });
    else if (body.action === "setPublic") r = await tx.medicine.updateMany({ where, data: { isPublic: body.isPublic } });
    else {
      if (body.categoryId) {
        const c = await tx.medicineCategory.findFirst({ where: { id: body.categoryId, tenantId } });
        if (!c) throw notFound("Category not found");
      }
      r = await tx.medicine.updateMany({ where, data: { categoryId: body.categoryId } });
    }
    await auditReq(req, { action: `medicine.bulk_${body.action}`, entityType: "Medicine", summary: `Bulk ${body.action} applied to ${r.count} medicine(s)` }, tx);
    return r.count;
  });
  res.json({ affected });
});

inventoryRouter.post("/medicines/:id/image", requireTenant("medicines.write"), uploadSingle("image"), async (req, res) => {
  const m = await prisma.medicine.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!m) throw notFound("Medicine not found");
  const sniff = requireFile(req.file, ["png", "jpg", "webp"]);
  const key = makeKey("public", req.tenant!.id, "products", sniff.ext);
  await storage.put(key, req.file!.buffer, sniff.mime);
  await prisma.medicine.update({ where: { id: m.id }, data: { imageUrl: storage.publicUrl(key) } });
  const old = keyFromPublicUrl(m.imageUrl);
  if (old) await storage.delete(old).catch(() => undefined);
  res.json({ imageUrl: storage.publicUrl(key) });
});

// ── Batches (internal) ─────────────────────────────────────────────────────
const batchSchema = z.object({
  batchNumber: z.string().trim().min(1).max(64),
  expiryDate: z.union([z.string(), z.null()]).optional().transform((v) => (v ? new Date(v) : null)),
  quantity: z.coerce.number().int().min(0).max(10_000_000),
  purchasePrice: z.union([z.string(), z.number(), z.null()]).optional().transform((v) => (v === null || v === undefined || v === "" ? null : String(v))),
  supplierName: z.string().trim().max(120).optional().nullable(),
});

inventoryRouter.post("/medicines/:id/batches", requireTenant("medicines.write"), async (req, res) => {
  const data = parse(batchSchema, req.body);
  const m = await prisma.medicine.findFirst({ where: { id: String(req.params.id), tenantId: req.tenant!.id } });
  if (!m) throw notFound("Medicine not found");
  const exists = await prisma.inventoryBatch.findUnique({ where: { medicineId_batchNumber: { medicineId: m.id, batchNumber: data.batchNumber } } });
  if (exists) throw conflict("This batch number already exists for the medicine");
  const b = await prisma.inventoryBatch.create({ data: { ...data, tenantId: req.tenant!.id, medicineId: m.id } });
  await auditReq(req, { action: "batch.created", entityType: "InventoryBatch", entityId: b.id, summary: `Batch ${b.batchNumber} added to ${m.brandName}` });
  res.status(201).json(b);
});

inventoryRouter.delete("/medicines/:id/batches/:batchId", requireTenant("medicines.write"), async (req, res) => {
  const b = await prisma.inventoryBatch.findFirst({ where: { id: String(req.params.batchId), medicineId: String(req.params.id), tenantId: req.tenant!.id } });
  if (!b) throw notFound("Batch not found");
  await prisma.inventoryBatch.delete({ where: { id: b.id } });
  await auditReq(req, { action: "batch.deleted", entityType: "InventoryBatch", entityId: b.id, summary: `Batch ${b.batchNumber} removed` });
  res.json({ ok: true });
});

// ── Inventory overview (expiry & low stock) ────────────────────────────────
inventoryRouter.get("/inventory/expiring", requireTenant("medicines.read"), async (req, res) => {
  const settings = await ensureTenantSettings(req.tenant!.id);
  const horizon = new Date(Date.now() + settings.expiryAlertDays * DAY);
  const batches = await prisma.inventoryBatch.findMany({
    where: { tenantId: req.tenant!.id, quantity: { gt: 0 }, expiryDate: { lte: horizon }, medicine: { archivedAt: null } },
    include: { medicine: { select: { id: true, brandName: true, sku: true } } },
    orderBy: { expiryDate: "asc" },
    take: 200,
  });
  res.json({
    days: settings.expiryAlertDays,
    items: batches.map((b) => ({ id: b.id, batchNumber: b.batchNumber, expiryDate: b.expiryDate?.toISOString().slice(0, 10) ?? null, quantity: b.quantity, medicine: b.medicine, expired: Boolean(b.expiryDate && b.expiryDate < new Date()) })),
  });
});

// ── Import / export ────────────────────────────────────────────────────────
inventoryRouter.get("/imports/template.xlsx", requireTenant("inventory.import"), async (_req, res) => {
  const buf = await buildTemplateWorkbook([
    { sku: "DEMO-SKU-001", brandName: "Demo Paracetamol 500", genericName: "Paracetamol", manufacturer: "Fictional Labs Pvt Ltd (Demo)", category: "Pain & Fever", kind: "Medicine", strength: "500 mg", dosageForm: "Tablet", packSize: "Strip of 10", prescriptionRequired: "N", mrp: 25, sellingPrice: 23.5, purchasePrice: 16.2, stockQuantity: 150, batchNumber: "DB24001", expiryDate: "2028-03-31" },
    { sku: "DEMO-SKU-002", brandName: "Demo ORS Sachet", genericName: "Oral Rehydration Salts", manufacturer: "Example Healthcare (Demo)", category: "Hydration", kind: "Healthcare", strength: "21.8 g", dosageForm: "Sachet", packSize: "1 sachet", prescriptionRequired: "N", mrp: 22, sellingPrice: 22, purchasePrice: 14, stockQuantity: 90, batchNumber: "OR2401", expiryDate: "03/2028" },
  ]);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", 'attachment; filename="pharmasetu-inventory-template.xlsx"');
  res.send(buf);
});

inventoryRouter.get("/imports", requireTenant("inventory.import"), async (req, res) => {
  const rows = await prisma.importJob.findMany({ where: { tenantId: req.tenant!.id }, orderBy: { createdAt: "desc" }, take: 50 });
  res.json({
    items: rows.map((j) => ({
      id: j.id, fileName: j.fileName, mode: j.mode, status: j.status, totalRows: j.totalRows, createdCount: j.createdCount, updatedCount: j.updatedCount,
      skippedCount: j.skippedCount, errorCount: j.errorCount, userName: j.userName, createdAt: iso(j.createdAt), completedAt: iso(j.completedAt),
    })),
  });
});

inventoryRouter.post("/imports", requireTenant("inventory.import"), uploadSingle("spreadsheet"), async (req, res) => {
  await assertFeature(req.tenant!.id, FEATURE.EXCEL_IMPORT, "Excel/CSV import");
  const sniff = requireFile(req.file, ["csv", "xlsx"]);
  const sheet = await parseSpreadsheet(req.file!.buffer, sniff.ext);
  if (sheet.rows.length === 0) throw badRequest("The file has a header row but no data rows");
  const key = makeKey("private", req.tenant!.id, "imports", sniff.ext);
  await storage.put(key, req.file!.buffer, sniff.mime);
  const fileName = req.file!.originalname.replace(/[^\w.\- ()]/g, "_").slice(0, 120);
  const job = await prisma.importJob.create({
    data: { tenantId: req.tenant!.id, userId: req.user!.id, userName: req.user!.name, fileName, fileKey: key, headers: sheet.headers, totalRows: sheet.rows.length },
  });
  res.status(201).json({
    id: job.id,
    fileName,
    headers: sheet.headers,
    totalRows: sheet.rows.length,
    suggestedMapping: suggestMapping(sheet.headers),
    fields: IMPORT_FIELDS,
    sampleRows: sheet.rows.slice(0, 5).map((r) => Object.fromEntries(sheet.headers.map((h) => [h, r[h] instanceof Date ? (r[h] as Date).toISOString().slice(0, 10) : (r[h] ?? "")]))),
  });
});

const mappingBody = z.object({
  mode: z.enum(["STOCK_ONLY", "FULL"]),
  mapping: z.record(z.string(), z.string().max(200)),
  skipInvalid: z.boolean().default(false),
  confirmUpdates: z.boolean().default(false),
});

async function loadJob(tenantId: string, id: string) {
  const job = await prisma.importJob.findFirst({ where: { id, tenantId } });
  if (!job) throw notFound("Import not found");
  return job;
}

inventoryRouter.post("/imports/:id/preview", requireTenant("inventory.import"), async (req, res) => {
  const body = parse(mappingBody, req.body);
  const job = await loadJob(req.tenant!.id, String(req.params.id));
  if (job.status !== "UPLOADED") throw badRequest("This import has already been processed");
  const ext = job.fileName.toLowerCase().endsWith(".csv") ? "csv" : "xlsx";
  const sheet = await parseSpreadsheet(await storage.get(job.fileKey), ext);
  const { summary, results } = await analyseImport(req.tenant!.id, sheet, body.mapping, body.mode);
  res.json({
    summary,
    rows: results.slice(0, 300).map((r) => ({ rowNumber: r.rowNumber, action: r.action, sku: r.sku, brandName: r.brandName, stockQuantity: r.values.stockQuantity ?? null, mrp: r.values.mrp ?? null, errors: r.errors, warnings: r.warnings })),
    errors: results.filter((r) => r.action === "error").flatMap((r) => r.errors.map((e) => ({ rowNumber: r.rowNumber, ...e }))).slice(0, 1000),
  });
});

inventoryRouter.post("/imports/:id/commit", requireTenant("inventory.import"), async (req, res) => {
  const body = parse(mappingBody, req.body);
  await assertFeature(req.tenant!.id, FEATURE.EXCEL_IMPORT, "Excel/CSV import");
  const result = await commitImport(req, String(req.params.id), req.tenant!.id, body.mapping, body.mode, { skipInvalid: body.skipInvalid, confirmUpdates: body.confirmUpdates });
  res.json({ id: result.job.id, status: result.job.status, created: result.job.createdCount, updated: result.job.updatedCount, skipped: result.job.skippedCount, errors: result.job.errorCount, summary: result.summary });
});

inventoryRouter.get("/imports/:id", requireTenant("inventory.import"), async (req, res) => {
  const job = await loadJob(req.tenant!.id, String(req.params.id));
  const errors = await prisma.importError.findMany({ where: { importJobId: job.id }, orderBy: { rowNumber: "asc" }, take: 500 });
  res.json({ ...job, fileKey: undefined, errors });
});

inventoryRouter.get("/imports/:id/errors.xlsx", requireTenant("inventory.import"), async (req, res) => {
  const job = await loadJob(req.tenant!.id, String(req.params.id));
  const errors = await prisma.importError.findMany({ where: { importJobId: job.id }, orderBy: { rowNumber: "asc" } });
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Import errors");
  ws.columns = [
    { header: "Row", key: "row", width: 8 },
    { header: "Column", key: "column", width: 22 },
    { header: "Error", key: "message", width: 60 },
    { header: "Original data", key: "raw", width: 100 },
  ];
  ws.getRow(1).font = { bold: true };
  for (const e of errors) ws.addRow({ row: e.rowNumber, column: safeCell(e.column), message: safeCell(e.message), raw: safeCell(JSON.stringify(e.rawData ?? {})) });
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="import-errors-${job.id}.xlsx"`);
  res.send(Buffer.from(await wb.xlsx.writeBuffer()));
});

inventoryRouter.get("/export/medicines.:format", requireTenant("inventory.import"), async (req, res) => {
  const format = String(req.params.format) === "csv" ? "csv" : "xlsx";
  const rows = await prisma.medicine.findMany({
    where: { tenantId: req.tenant!.id, archivedAt: null },
    include: { category: true, batches: { orderBy: { expiryDate: "asc" }, take: 1 } },
    orderBy: { brandName: "asc" },
  });
  const records = rows.map((m) => ({
    sku: m.sku, brandName: m.brandName, genericName: m.genericName, manufacturer: m.manufacturer, category: m.category?.name ?? null,
    kind: m.kind, strength: m.strength, dosageForm: m.dosageForm, packSize: m.packSize, prescriptionRequired: m.prescriptionRequired ? "Y" : "N",
    mrp: money(m.mrp), sellingPrice: money(m.sellingPrice), purchasePrice: money(m.purchasePrice), ptr: money(m.ptr), ptc: money(m.ptc),
    stockQuantity: m.stockQuantity, batchNumber: m.batches[0]?.batchNumber ?? null, expiryDate: m.batches[0]?.expiryDate?.toISOString().slice(0, 10) ?? null,
  }));
  await auditReq(req, { action: "inventory.exported", entityType: "Medicine", summary: `Exported ${records.length} medicines as ${format.toUpperCase()}` });
  if (format === "csv") {
    const esc = (v: unknown) => {
      const s = String(safeCell(v) ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [TEMPLATE_COLUMNS.map((c) => c.header).join(","), ...records.map((r) => TEMPLATE_COLUMNS.map((c) => esc(r[c.key as keyof typeof r])).join(","))].join("\n");
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${req.tenant!.slug}-medicines.csv"`);
    res.send("\uFEFF" + csv);
    return;
  }
  const buf = await buildTemplateWorkbook(records);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${req.tenant!.slug}-medicines.xlsx"`);
  res.send(buf);
});
