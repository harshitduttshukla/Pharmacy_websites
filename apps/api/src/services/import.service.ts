import {
  DOSAGE_FORMS,
  IMPORT_FIELDS,
  parseExpiry,
  parseMoney,
  parseQuantity,
  parseYesNo,
  requiredFieldsFor,
  slugify,
  type ColumnMapping,
  type ImportFieldKey,
  type ImportMode,
  type MedicineParsed,
} from "@pharmasetu/shared";
import ExcelJS from "exceljs";
import type { Request } from "express";
import Papa from "papaparse";
import { auditReq } from "../lib/audit.js";
import { badRequest, HttpError } from "../lib/errors.js";
import { prisma, type Tx } from "../lib/prisma.js";
import { storage } from "../lib/storage.js";
import { assertMedicineCapacity } from "./billing.service.js";
import { createMedicine, duplicateKey, updateMedicine } from "./medicine.service.js";

export const MAX_IMPORT_ROWS = 5000;

export interface ParsedSheet {
  headers: string[];
  rows: Record<string, unknown>[];
}

function cellValue(v: ExcelJS.CellValue): unknown {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v;
  if (typeof v === "object") {
    if ("result" in v) return cellValue(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("text" in v) return (v as { text: string }).text;
    if ("error" in v) return null;
  }
  return v;
}

export async function parseSpreadsheet(buf: Buffer, ext: string): Promise<ParsedSheet> {
  if (ext === "csv") {
    const text = buf.toString("utf8").replace(/^\uFEFF/, "");
    const out = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: "greedy", transformHeader: (h) => h.trim() });
    const headers = (out.meta.fields ?? []).filter(Boolean);
    if (out.data.length > MAX_IMPORT_ROWS) throw badRequest(`Files may contain at most ${MAX_IMPORT_ROWS} rows`);
    return { headers, rows: out.data };
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ArrayBuffer);
  const ws = wb.worksheets.find((w) => w.actualRowCount > 0 && !/instruction/i.test(w.name)) ?? wb.worksheets[0];
  if (!ws) throw badRequest("The workbook has no worksheets");
  let headerRowNo = 0;
  let headers: string[] = [];
  ws.eachRow({ includeEmpty: false }, (row, n) => {
    if (headerRowNo) return;
    const vals = (row.values as ExcelJS.CellValue[]).slice(1).map((v) => String(cellValue(v) ?? "").trim());
    if (vals.filter(Boolean).length >= 2) {
      headerRowNo = n;
      headers = vals;
    }
  });
  if (!headerRowNo) throw badRequest("Could not find a header row in the first worksheet");
  const rows: Record<string, unknown>[] = [];
  ws.eachRow({ includeEmpty: false }, (row, n) => {
    if (n <= headerRowNo) return;
    if (rows.length >= MAX_IMPORT_ROWS) throw badRequest(`Files may contain at most ${MAX_IMPORT_ROWS} rows`);
    const obj: Record<string, unknown> = { __row: n };
    let any = false;
    headers.forEach((h, i) => {
      if (!h) return;
      const v = cellValue(row.getCell(i + 1).value);
      if (v !== null && v !== "") any = true;
      obj[h] = v;
    });
    if (any) rows.push(obj);
  });
  return { headers: headers.filter(Boolean), rows };
}

const FORM_ALIASES: Record<string, string> = { tab: "Tablet", tabs: "Tablet", cap: "Capsule", caps: "Capsule", syp: "Syrup", inj: "Injection", oint: "Ointment", susp: "Suspension", drop: "Drops", sach: "Sachet", sol: "Solution" };
function normaliseForm(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  const s = String(v).trim().toLowerCase().replace(/\.$/, "");
  const hit = DOSAGE_FORMS.find((f) => f.toLowerCase() === s);
  return hit ?? FORM_ALIASES[s] ?? "Other";
}
function normaliseKind(v: unknown): "MEDICINE" | "DEVICE" | "HEALTHCARE" | null {
  if (v === null || v === undefined || v === "") return null;
  const s = String(v).toLowerCase();
  if (s.includes("device") || s.includes("equipment") || s.includes("surgical")) return "DEVICE";
  if (s.includes("health") || s.includes("fmcg") || s.includes("otc product") || s.includes("consumable")) return "HEALTHCARE";
  return "MEDICINE";
}
const text = (v: unknown, max: number) => {
  if (v === null || v === undefined) return null;
  const s = String(v instanceof Date ? v.toISOString().slice(0, 10) : v).trim();
  return s ? s.slice(0, max) : null;
};

export interface RowResult {
  rowNumber: number;
  action: "create" | "update" | "unchanged" | "error";
  sku: string | null;
  brandName: string | null;
  errors: { column: string | null; message: string }[];
  warnings: string[];
  values: Partial<Record<ImportFieldKey, unknown>>;
  raw: Record<string, unknown>;
}

export async function analyseImport(tenantId: string, sheet: ParsedSheet, mapping: ColumnMapping, mode: ImportMode) {
  for (const k of Object.keys(mapping)) {
    if (!IMPORT_FIELDS.some((f) => f.key === k)) throw badRequest(`Unknown field in mapping: ${k}`);
    const col = mapping[k as ImportFieldKey];
    if (col && !sheet.headers.includes(col)) throw badRequest(`Column "${col}" is not in the file`);
  }
  const missing = requiredFieldsFor(mode).filter((f) => !mapping[f]);
  if (missing.length) throw badRequest(`Map the required columns: ${missing.join(", ")}`);

  const existing = await prisma.medicine.findMany({
    where: { tenantId },
    select: { id: true, sku: true, brandName: true, strength: true, packSize: true, stockQuantity: true, mrp: true, archivedAt: true },
  });
  const bySku = new Map(existing.map((m) => [m.sku.toLowerCase(), m]));
  const byIdentity = new Map(existing.filter((m) => !m.archivedAt).map((m) => [duplicateKey(m.brandName, m.strength, m.packSize), m]));
  const seenSku = new Map<string, number>();
  const results: RowResult[] = [];

  sheet.rows.forEach((raw, idx) => {
    const rowNumber = typeof raw.__row === "number" ? raw.__row : idx + 2; // +2: header row + 1-based
    const get = (k: ImportFieldKey) => (mapping[k] ? raw[mapping[k]!] : undefined);
    const errors: RowResult["errors"] = [];
    const warnings: string[] = [];
    const v: Partial<Record<ImportFieldKey, unknown>> = {};
    const col = (k: ImportFieldKey) => mapping[k] ?? k;

    const sku = text(get("sku"), 64);
    if (!sku) errors.push({ column: col("sku"), message: "SKU is required" });
    else if (!/^[A-Za-z0-9._/-]+$/.test(sku)) errors.push({ column: col("sku"), message: "SKU may contain only letters, numbers, . _ / -" });
    v.sku = sku;

    const qty = parseQuantity(get("stockQuantity"));
    if (qty === null) errors.push({ column: col("stockQuantity"), message: "Stock quantity must be a whole number ≥ 0" });
    v.stockQuantity = qty;

    if (mode === "FULL") {
      v.brandName = text(get("brandName"), 160);
      v.genericName = text(get("genericName"), 200);
      v.manufacturer = text(get("manufacturer"), 160);
      v.category = text(get("category"), 80);
      v.kind = normaliseKind(get("kind"));
      v.strength = text(get("strength"), 80);
      v.dosageForm = normaliseForm(get("dosageForm"));
      v.packSize = text(get("packSize"), 80);
      const rx = get("prescriptionRequired");
      v.prescriptionRequired = parseYesNo(rx);
      if (rx !== undefined && rx !== null && rx !== "" && v.prescriptionRequired === null) warnings.push(`Prescription value "${rx}" not understood — treated as not required`);
      for (const k of ["mrp", "sellingPrice", "purchasePrice", "ptr", "ptc"] as const) {
        const rawV = get(k);
        const parsed = parseMoney(rawV);
        if (rawV !== undefined && rawV !== null && rawV !== "" && parsed === null) errors.push({ column: col(k), message: `${k.toUpperCase() === "MRP" ? "MRP" : k} must be a valid amount` });
        v[k] = parsed;
      }
      v.batchNumber = text(get("batchNumber"), 64);
      const expRaw = get("expiryDate");
      v.expiryDate = parseExpiry(expRaw);
      if (expRaw && !v.expiryDate) errors.push({ column: col("expiryDate"), message: `Unrecognised expiry date "${String(expRaw)}"` });
      if (v.expiryDate instanceof Date && v.expiryDate < new Date()) warnings.push("Batch is already expired");
      if (v.mrp && v.sellingPrice && Number(v.sellingPrice) > Number(v.mrp)) errors.push({ column: col("sellingPrice"), message: "Selling price cannot exceed MRP" });
    }

    let action: RowResult["action"] = "error";
    if (sku) {
      const key = sku.toLowerCase();
      if (seenSku.has(key)) {
        errors.push({ column: col("sku"), message: `Duplicate SKU in file (first seen on row ${seenSku.get(key)})` });
      } else seenSku.set(key, rowNumber);
      const match = bySku.get(key);
      if (match) {
        if (match.archivedAt) warnings.push("Matches an archived medicine — it will be updated but stay archived");
        if (mode === "STOCK_ONLY") action = match.stockQuantity === qty ? "unchanged" : "update";
        else action = "update";
        if (mode === "FULL" && match.stockQuantity === qty && v.mrp === match.mrp.toFixed(2) && !v.brandName) action = "unchanged";
      } else if (mode === "STOCK_ONLY") {
        errors.push({ column: col("sku"), message: "SKU not found — stock-only imports update existing medicines only" });
      } else {
        if (!v.brandName) errors.push({ column: col("brandName"), message: "Brand name is required for new medicines" });
        if (!v.mrp) errors.push({ column: col("mrp"), message: "MRP is required for new medicines" });
        const dup = v.brandName ? byIdentity.get(duplicateKey(String(v.brandName), v.strength as string | null, v.packSize as string | null)) : undefined;
        if (dup) warnings.push(`Possible duplicate of existing SKU ${dup.sku} (same brand, strength and pack)`);
        action = "create";
      }
    }
    if (errors.length) action = "error";
    results.push({ rowNumber, action, sku, brandName: (v.brandName as string) ?? bySku.get(sku?.toLowerCase() ?? "")?.brandName ?? null, errors, warnings, values: v, raw });
  });

  const summary = {
    totalRows: results.length,
    create: results.filter((r) => r.action === "create").length,
    update: results.filter((r) => r.action === "update").length,
    unchanged: results.filter((r) => r.action === "unchanged").length,
    errors: results.filter((r) => r.action === "error").length,
    warnings: results.filter((r) => r.warnings.length).length,
  };
  return { summary, results };
}

export async function commitImport(
  req: Request,
  jobId: string,
  tenantId: string,
  mapping: ColumnMapping,
  mode: ImportMode,
  opts: { skipInvalid: boolean; confirmUpdates: boolean },
) {
  const job = await prisma.importJob.findFirst({ where: { id: jobId, tenantId } });
  if (!job) throw new HttpError(404, "Import not found", "NOT_FOUND");
  if (job.status !== "UPLOADED") throw badRequest("This import has already been processed");
  const ext = job.fileName.toLowerCase().endsWith(".csv") ? "csv" : "xlsx";
  const sheet = await parseSpreadsheet(await storage.get(job.fileKey), ext);
  const { summary, results } = await analyseImport(tenantId, sheet, mapping, mode);

  if (summary.errors > 0 && !opts.skipInvalid) {
    throw new HttpError(400, `${summary.errors} row(s) have errors. Fix them or choose to skip invalid rows.`, "IMPORT_HAS_ERRORS");
  }
  if (summary.update > 0 && !opts.confirmUpdates) {
    throw new HttpError(400, `${summary.update} existing medicine(s) would be updated. Please confirm the updates.`, "IMPORT_NEEDS_CONFIRMATION");
  }
  if (summary.create > 0) await assertMedicineCapacity(tenantId, summary.create);

  const userId = req.user!.id;
  const outcome = await prisma.$transaction(
    async (tx) => {
      const categoryCache = new Map<string, string>();
      const resolveCategory = async (name: string | null): Promise<string | null | undefined> => {
        if (!name) return undefined;
        const k = name.toLowerCase();
        if (categoryCache.has(k)) return categoryCache.get(k)!;
        const slug = slugify(name, 60);
        const c = await tx.medicineCategory.upsert({
          where: { tenantId_slug: { tenantId, slug } },
          create: { tenantId, name, slug },
          update: {},
        });
        categoryCache.set(k, c.id);
        return c.id;
      };

      let created = 0;
      let updated = 0;
      for (const r of results) {
        if (r.action === "create") {
          const v = r.values;
          const input: MedicineParsed = {
            sku: String(v.sku),
            brandName: String(v.brandName),
            genericName: (v.genericName as string) ?? null,
            manufacturer: (v.manufacturer as string) ?? null,
            categoryId: (await resolveCategory(v.category as string | null)) ?? null,
            kind: (v.kind as MedicineParsed["kind"]) ?? "MEDICINE",
            strength: (v.strength as string) ?? null,
            dosageForm: (v.dosageForm as MedicineParsed["dosageForm"]) ?? null,
            packSize: (v.packSize as string) ?? null,
            prescriptionRequired: (v.prescriptionRequired as boolean) ?? false,
            mrp: String(v.mrp),
            sellingPrice: (v.sellingPrice as string) ?? null,
            purchasePrice: (v.purchasePrice as string) ?? null,
            ptr: (v.ptr as string) ?? null,
            ptc: (v.ptc as string) ?? null,
            stockQuantity: Number(v.stockQuantity),
            lowStockThreshold: 10,
            isPublic: true,
            batchNumber: (v.batchNumber as string) ?? null,
            expiryDate: (v.expiryDate as Date) ?? null,
          };
          const m = await createMedicine(tenantId, input, userId, tx);
          await tx.inventoryTransaction.updateMany({ where: { medicineId: m.id }, data: { type: "IMPORT", importJobId: jobId, note: `Imported from ${job.fileName}` } });
          created++;
        } else if (r.action === "update") {
          const existing = await tx.medicine.findUniqueOrThrow({ where: { tenantId_sku: { tenantId, sku: String(r.values.sku) } }, select: { id: true } });
          const v = r.values;
          const patch: Partial<MedicineParsed> & { stockNote?: string | null } = { stockQuantity: Number(v.stockQuantity), stockNote: `Imported from ${job.fileName}` };
          if (mode === "FULL") {
            // Only overwrite fields that actually have a value in the file — blank cells never erase data.
            const setIf = <K extends keyof MedicineParsed>(k: K, val: unknown) => {
              if (val !== null && val !== undefined && val !== "") (patch as Record<string, unknown>)[k] = val;
            };
            setIf("brandName", v.brandName);
            setIf("genericName", v.genericName);
            setIf("manufacturer", v.manufacturer);
            setIf("kind", v.kind);
            setIf("strength", v.strength);
            setIf("dosageForm", v.dosageForm);
            setIf("packSize", v.packSize);
            setIf("prescriptionRequired", v.prescriptionRequired);
            setIf("mrp", v.mrp);
            setIf("sellingPrice", v.sellingPrice);
            setIf("purchasePrice", v.purchasePrice);
            setIf("ptr", v.ptr);
            setIf("ptc", v.ptc);
            setIf("batchNumber", v.batchNumber);
            setIf("expiryDate", v.expiryDate);
            const cat = await resolveCategory(v.category as string | null);
            if (cat) patch.categoryId = cat;
          }
          await updateMedicine(tenantId, existing.id, patch, userId, tx, "IMPORT", jobId);
          updated++;
        }
      }

      const errorRows = results.filter((r) => r.action === "error");
      if (errorRows.length) {
        await tx.importError.createMany({
          data: errorRows.flatMap((r) =>
            r.errors.map((e) => ({ importJobId: jobId, rowNumber: r.rowNumber, column: e.column, message: e.message, rawData: sanitizeRaw(r.raw) })),
          ),
        });
      }
      const done = await tx.importJob.update({
        where: { id: jobId },
        data: {
          status: "COMPLETED",
          mode,
          mapping,
          totalRows: summary.totalRows,
          createdCount: created,
          updatedCount: updated,
          skippedCount: summary.unchanged + errorRows.length,
          errorCount: errorRows.length,
          completedAt: new Date(),
        },
      });
      await auditReq(
        req,
        {
          action: "inventory.imported",
          entityType: "ImportJob",
          entityId: jobId,
          summary: `Imported ${job.fileName}: ${created} created, ${updated} updated, ${errorRows.length} skipped with errors`,
          metadata: { ...summary, mode },
        },
        tx,
      );
      return done;
    },
    { timeout: 120_000, maxWait: 10_000 },
  );
  return { job: outcome, summary };
}

function sanitizeRaw(raw: Record<string, unknown>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) if (k !== "__row") out[k] = v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? "").slice(0, 200);
  return out;
}

/** Neutralises spreadsheet formula injection in exported cells. */
export function safeCell(v: unknown): string | number | Date | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number" || v instanceof Date) return v;
  const s = String(v);
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

export const TEMPLATE_COLUMNS: { header: string; key: ImportFieldKey; width: number; note: string }[] = [
  { header: "SKU", key: "sku", width: 14, note: "Required. Your unique item code from billing software." },
  { header: "Brand Name", key: "brandName", width: 30, note: "Required for new items." },
  { header: "Generic Name", key: "genericName", width: 30, note: "Salt / composition." },
  { header: "Manufacturer", key: "manufacturer", width: 26, note: "" },
  { header: "Category", key: "category", width: 20, note: "Created automatically if new." },
  { header: "Item Type", key: "kind", width: 14, note: "Medicine / Device / Healthcare" },
  { header: "Strength", key: "strength", width: 12, note: "e.g. 500 mg" },
  { header: "Dosage Form", key: "dosageForm", width: 14, note: "Tablet, Capsule, Syrup…" },
  { header: "Pack Size", key: "packSize", width: 14, note: "e.g. Strip of 10" },
  { header: "Prescription Required", key: "prescriptionRequired", width: 12, note: "Y / N" },
  { header: "MRP", key: "mrp", width: 10, note: "Required for new items. Rupees, up to 2 decimals." },
  { header: "Selling Price", key: "sellingPrice", width: 12, note: "" },
  { header: "Purchase Price", key: "purchasePrice", width: 12, note: "PRIVATE — never shown publicly for retail pharmacies." },
  { header: "PTR", key: "ptr", width: 10, note: "Hospital disclosure: price to retailer." },
  { header: "PTC", key: "ptc", width: 10, note: "Hospital disclosure: price to consumer." },
  { header: "Stock Quantity", key: "stockQuantity", width: 12, note: "Required. Whole number." },
  { header: "Batch Number", key: "batchNumber", width: 14, note: "Internal only." },
  { header: "Expiry Date", key: "expiryDate", width: 12, note: "YYYY-MM-DD, DD/MM/YYYY or MM/YYYY" },
];

export async function buildTemplateWorkbook(sampleRows: Record<string, unknown>[] = []) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "PharmaSetu";
  const ws = wb.addWorksheet("Inventory", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = TEMPLATE_COLUMNS.map((c) => ({ header: c.header, key: c.key, width: c.width }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF087F72" } };
  TEMPLATE_COLUMNS.forEach((c, i) => {
    if (c.note) ws.getCell(1, i + 1).note = c.note;
  });
  for (const r of sampleRows) ws.addRow(Object.fromEntries(Object.entries(r).map(([k, v]) => [k, safeCell(v)])));
  const info = wb.addWorksheet("Instructions");
  info.getColumn(1).width = 110;
  [
    "PharmaSetu inventory import template",
    "",
    "• Keep the header row. Column order does not matter — you can map columns during import.",
    "• Full import: SKU, Brand Name, MRP and Stock Quantity are required for new items.",
    "• Stock-only import: only SKU and Stock Quantity are needed; unknown SKUs are reported as errors.",
    "• Existing items are matched by SKU. You will see every update in the preview before anything is saved.",
    "• Blank cells never erase existing data. Medicines missing from the file are NOT deleted.",
    "• Purchase price and batch details stay private. PTR/PTC are published only in hospital disclosure mode.",
    "• Example rows (if any) are fictional demonstration data.",
  ].forEach((line, i) => {
    info.getCell(i + 1, 1).value = line;
    if (i === 0) info.getCell(i + 1, 1).font = { bold: true, size: 14 };
  });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

export type { Tx };
