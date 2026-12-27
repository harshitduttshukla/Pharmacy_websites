/**
 * Generates docs/samples/sample-inventory-50.xlsx and .csv — 50 FICTIONAL records for trying the import wizard
 * with the demo retail pharmacy (Aarogya Medical Store):
 *   • 10 rows update existing demo SKUs (AMS-PCM500 …) with new stock / prices
 *   • 40 rows create new items (hospital-range items + alternate pack sizes)
 * Run: npm run samples
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG, DEVICE_MAKERS, MANUFACTURERS } from "../src/seed/catalog.js";
import { buildTemplateWorkbook, TEMPLATE_COLUMNS } from "../src/services/import.service.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const outDir = resolve(root, "docs/samples");
mkdirSync(outDir, { recursive: true });

const money = (n: number) => Math.round(n * 2) / 2;
const kindLabel = { MEDICINE: "Medicine", DEVICE: "Device", HEALTHCARE: "Healthcare" } as const;
const rows: Record<string, unknown>[] = [];

// 10 updates to existing demo SKUs (deterministic changes).
const updates: [string, number][] = [["PCM500", 132], ["ORS21", 75], ["VITC500", 60], ["CTZ10", 0], ["PAN40", 48], ["CALD3", 22], ["ANTSOL", 31], ["GAUZE", 40], ["THERMO", 9], ["BANDAID", 120]];
for (const [code, stock] of updates) {
  const it = CATALOG.find((c) => c.code === code);
  if (!it) throw new Error(`Catalog item ${code} missing`);
  rows.push({
    sku: `AMS-${it.code}`, brandName: it.name, genericName: it.generic, manufacturer: "", category: it.category, kind: kindLabel[it.kind],
    strength: it.strength, dosageForm: it.form, packSize: it.pack, prescriptionRequired: it.rx ? "Y" : "N",
    mrp: it.mrp, sellingPrice: "", purchasePrice: "", ptr: "", ptc: "", stockQuantity: stock, batchNumber: `SMP${code}`.slice(0, 12), expiryDate: "2028-06-30",
  });
}

// 20 items from the hospital range (not stocked by the demo retail store) → creates.
const hospital = CATALOG.filter((c) => c.hospitalOnly).slice(0, 20);
hospital.forEach((it, i) => {
  const maker = it.kind === "DEVICE" ? DEVICE_MAKERS[i % DEVICE_MAKERS.length] : MANUFACTURERS[i % MANUFACTURERS.length];
  rows.push({
    sku: `SMP-H${String(i + 1).padStart(3, "0")}`, brandName: it.name, genericName: it.generic, manufacturer: maker, category: it.category, kind: kindLabel[it.kind],
    strength: it.strength, dosageForm: it.form, packSize: it.pack, prescriptionRequired: it.rx ? "Y" : "N",
    mrp: it.mrp, sellingPrice: money(it.mrp * 0.95), purchasePrice: money(it.mrp * 0.68), ptr: money(it.mrp * 0.7), ptc: money(it.mrp * 0.9),
    stockQuantity: 10 + ((i * 37) % 90), batchNumber: `SH${24100 + i}`, expiryDate: `${String((i % 12) + 1).padStart(2, "0")}/2028`,
  });
});

// 20 alternate pack sizes of retail items → creates.
const retail = CATALOG.filter((c) => !c.hospitalOnly && c.kind === "MEDICINE" && c.pack.startsWith("Strip")).slice(0, 20);
retail.forEach((it, i) => {
  const maker = MANUFACTURERS[(i + 2) % MANUFACTURERS.length];
  const mrp = money(it.mrp * 2.8);
  rows.push({
    sku: `SMP-P${String(i + 1).padStart(3, "0")}`, brandName: `${it.name} (Pack of 3 strips)`, genericName: it.generic, manufacturer: maker, category: it.category, kind: "Medicine",
    strength: it.strength, dosageForm: it.form, packSize: `3 × ${it.pack}`, prescriptionRequired: it.rx ? "Y" : "N",
    mrp, sellingPrice: money(mrp * 0.96), purchasePrice: money(mrp * 0.7), ptr: "", ptc: "",
    stockQuantity: (i * 13) % 60, batchNumber: `SP${24200 + i}`, expiryDate: `2028-${String((i % 12) + 1).padStart(2, "0")}-28`,
  });
});

if (rows.length !== 50) throw new Error(`Expected 50 rows, got ${rows.length}`);

const xlsx = await buildTemplateWorkbook(rows);
writeFileSync(resolve(outDir, "sample-inventory-50.xlsx"), xlsx);

const esc = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = [TEMPLATE_COLUMNS.map((c) => c.header).join(","), ...rows.map((r) => TEMPLATE_COLUMNS.map((c) => esc(r[c.key])).join(","))].join("\n");
writeFileSync(resolve(outDir, "sample-inventory-50.csv"), csv + "\n");
console.log(`✔ Wrote ${rows.length} fictional records to docs/samples/sample-inventory-50.{xlsx,csv}`);
process.exit(0);
