/**
 * Column mapping for CSV/XLSX stock imports.
 * Billing software exports use very different headings ("Item Name", "Product", "M.R.P", "Qty", "Closing Stock"…).
 * We normalise headings and match them against configurable aliases.
 */

export const IMPORT_FIELDS = [
  { key: "sku", label: "SKU / Item code", required: true, stockOnly: true },
  { key: "brandName", label: "Brand / product name", required: true, stockOnly: false },
  { key: "genericName", label: "Generic name / salt", required: false, stockOnly: false },
  { key: "manufacturer", label: "Manufacturer / company", required: false, stockOnly: false },
  { key: "category", label: "Category", required: false, stockOnly: false },
  { key: "kind", label: "Item type (medicine/device/healthcare)", required: false, stockOnly: false },
  { key: "strength", label: "Strength", required: false, stockOnly: false },
  { key: "dosageForm", label: "Dosage form", required: false, stockOnly: false },
  { key: "packSize", label: "Pack size", required: false, stockOnly: false },
  { key: "prescriptionRequired", label: "Prescription required (Y/N)", required: false, stockOnly: false },
  { key: "mrp", label: "MRP", required: true, stockOnly: false },
  { key: "sellingPrice", label: "Selling price", required: false, stockOnly: false },
  { key: "purchasePrice", label: "Purchase price (private)", required: false, stockOnly: false },
  { key: "ptr", label: "PTR (price to retailer)", required: false, stockOnly: false },
  { key: "ptc", label: "PTC (price to consumer)", required: false, stockOnly: false },
  { key: "stockQuantity", label: "Stock quantity", required: true, stockOnly: true },
  { key: "batchNumber", label: "Batch number", required: false, stockOnly: false },
  { key: "expiryDate", label: "Expiry date", required: false, stockOnly: false },
] as const;

export type ImportFieldKey = (typeof IMPORT_FIELDS)[number]["key"];
export type ImportMode = "STOCK_ONLY" | "FULL";
export type ColumnMapping = Partial<Record<ImportFieldKey, string>>;

export const DEFAULT_COLUMN_ALIASES: Record<ImportFieldKey, string[]> = {
  sku: ["sku", "item code", "itemcode", "product code", "code", "item id", "barcode", "product id", "medicine id"],
  brandName: ["brand name", "brand", "item name", "itemname", "product", "product name", "medicine", "medicine name", "item", "description", "name"],
  genericName: ["generic name", "generic", "salt", "salt name", "composition", "molecule", "content"],
  manufacturer: ["manufacturer", "mfr", "mfg", "company", "company name", "marketed by", "brand owner", "mfg name"],
  category: ["category", "group", "item group", "product group", "therapeutic class", "type of item"],
  kind: ["item type", "kind", "product type"],
  strength: ["strength", "potency", "dose strength"],
  dosageForm: ["dosage form", "form", "formulation", "unit type"],
  packSize: ["pack size", "pack", "packing", "pack qty", "unit", "uom"],
  prescriptionRequired: ["prescription required", "rx", "rx required", "schedule h", "prescription", "schedule"],
  mrp: ["mrp", "m.r.p", "m r p", "max retail price", "maximum retail price", "mrp rs"],
  sellingPrice: ["selling price", "sale price", "sale rate", "rate", "s rate", "srate", "price"],
  purchasePrice: ["purchase price", "purchase rate", "p rate", "prate", "cost", "cost price", "landing cost"],
  ptr: ["ptr", "price to retailer", "price to retail"],
  ptc: ["ptc", "price to consumer", "patient price", "patient selling price"],
  stockQuantity: ["stock quantity", "stock", "qty", "quantity", "closing stock", "closing qty", "balance", "bal qty", "available qty", "current stock"],
  batchNumber: ["batch number", "batch", "batch no", "batchno", "lot"],
  expiryDate: ["expiry date", "expiry", "exp", "exp date", "expdate", "best before"],
};

export const normaliseHeader = (h: string) =>
  String(h ?? "")
    .toLowerCase()
    .replace(/[_\-./()]+/g, " ")
    .replace(/[^a-z0-9 ]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Suggests a mapping for the given file headings. Each heading is used at most once. */
export function suggestMapping(
  headers: string[],
  aliases: Record<ImportFieldKey, string[]> = DEFAULT_COLUMN_ALIASES,
): ColumnMapping {
  const mapping: ColumnMapping = {};
  const used = new Set<string>();
  const norm = headers.map((h) => ({ raw: h, n: normaliseHeader(h) }));
  // Pass 1: exact alias matches; Pass 2: heading contains alias.
  for (const pass of [0, 1] as const) {
    for (const field of IMPORT_FIELDS) {
      if (mapping[field.key]) continue;
      const list = aliases[field.key].map(normaliseHeader);
      const hit = norm.find(
        ({ raw, n }) => !used.has(raw) && (pass === 0 ? list.includes(n) : list.some((a) => a.length > 2 && n.includes(a))),
      );
      if (hit) {
        mapping[field.key] = hit.raw;
        used.add(hit.raw);
      }
    }
  }
  return mapping;
}

export function requiredFieldsFor(mode: ImportMode): ImportFieldKey[] {
  return mode === "STOCK_ONLY" ? ["sku", "stockQuantity"] : ["sku", "brandName", "mrp", "stockQuantity"];
}

export const parseYesNo = (v: unknown): boolean | null => {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "boolean") return v;
  const s = String(v).trim().toLowerCase();
  if (["y", "yes", "true", "1", "rx", "h", "h1", "x", "schedule h", "required"].includes(s)) return true;
  if (["n", "no", "false", "0", "otc", "none", "not required"].includes(s)) return false;
  return null;
};

/** Parses common expiry formats: 2027-03-31, 31/03/2027, 03/2027, 03-27, Mar-2027, Excel serial numbers. */
export function parseExpiry(v: unknown): Date | null {
  if (v === null || v === undefined || v === "") return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v === "number") {
    // Excel serial date (days since 1899-12-30)
    if (v > 20000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + v * 86400000);
    return null;
  }
  const s = String(v).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return utc(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return utc(+m[3], +m[2], +m[1]);
  m = s.match(/^(\d{1,2})[/.-](\d{4})$/);
  if (m) return endOfMonth(+m[2], +m[1]);
  m = s.match(/^(\d{1,2})[/.-](\d{2})$/);
  if (m) return endOfMonth(2000 + +m[2], +m[1]);
  m = s.match(/^([A-Za-z]{3})[a-z]*[\s/.-]*(\d{2,4})$/);
  if (m) {
    const month = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(m[1].toLowerCase()) + 1;
    if (month > 0) return endOfMonth(m[2].length === 2 ? 2000 + +m[2] : +m[2], month);
  }
  return null;
}

function utc(y: number, mo: number, d: number): Date | null {
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCMonth() === mo - 1 ? dt : null;
}
function endOfMonth(y: number, mo: number): Date | null {
  if (mo < 1 || mo > 12 || y < 2000 || y > 2100) return null;
  return new Date(Date.UTC(y, mo, 0));
}

/** Parses "₹1,234.50", "1234.5", 25 → "1234.50"-style decimal string, or null when invalid. */
export function parseMoney(v: unknown): string | null {
  if (v === null || v === undefined || v === "") return null;
  const s = typeof v === "number" ? v.toString() : String(v).replace(/[₹,\s]|rs\.?|inr/gi, "");
  if (!/^\d{1,8}(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return (Math.round(n * 100) / 100).toFixed(2);
}

export function parseQuantity(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const s = typeof v === "number" ? v.toString() : String(v).replace(/[,\s]/g, "");
  if (!/^\d+(\.0+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) && n <= 10_000_000 ? n : null;
}
