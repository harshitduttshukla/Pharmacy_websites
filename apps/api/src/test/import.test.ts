import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { safeCell } from "../services/import.service.js";
import { as, post, prisma, resetDemo, type Session } from "./helpers.js";

const SAMPLE = resolve(import.meta.dirname, "../../../../docs/samples/sample-inventory-50.xlsx");

describe("Excel / CSV import", () => {
  let s: Session;
  let base: string;

  beforeAll(async () => {
    await resetDemo();
    s = await as.owner();
    base = `/api/tenants/${s.tenantId}`;
  });

  it("downloads the template workbook", async () => {
    const res = await s.agent.get(`${base}/imports/template.xlsx`).buffer(true);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("spreadsheetml");
  });

  it("uploads the 50-row sample, suggests mappings, previews and commits transactionally", async () => {
    const up = await s.agent.post(`${base}/imports`).set("x-csrf-token", s.csrf).attach("file", readFileSync(SAMPLE), "sample-inventory-50.xlsx");
    expect(up.status).toBe(201);
    expect(up.body.totalRows).toBe(50);
    expect(up.body.suggestedMapping).toMatchObject({ sku: "SKU", brandName: "Brand Name", mrp: "MRP", stockQuantity: "Stock Quantity" });

    const body = { mode: "FULL", mapping: up.body.suggestedMapping };
    const pv = await post(s, `${base}/imports/${up.body.id}/preview`, body);
    expect(pv.status).toBe(200);
    expect(pv.body.summary).toMatchObject({ totalRows: 50, create: 40, update: 10, errors: 0 });

    // Updates require explicit confirmation.
    const refused = await post(s, `${base}/imports/${up.body.id}/commit`, body);
    expect(refused.status).toBe(400);

    const before = await prisma.medicine.count({ where: { tenantId: s.tenantId! } });
    const commit = await post(s, `${base}/imports/${up.body.id}/commit`, { ...body, confirmUpdates: true });
    expect(commit.status).toBe(200);
    expect(commit.body).toMatchObject({ status: "COMPLETED", created: 40, updated: 10 });
    expect(await prisma.medicine.count({ where: { tenantId: s.tenantId! } })).toBe(before + 40);
    const pcm = await prisma.medicine.findFirstOrThrow({ where: { tenantId: s.tenantId!, sku: "AMS-PCM500" } });
    expect(pcm.stockQuantity).toBe(132);
    expect(pcm.manufacturer).not.toBeNull(); // blank cell in file did not overwrite

    // A processed job cannot be committed twice.
    expect((await post(s, `${base}/imports/${up.body.id}/commit`, { ...body, confirmUpdates: true })).status).toBe(400);
  });

  it("reports row-level errors, duplicate SKUs and requires skipInvalid", async () => {
    const csv = [
      "Item Code,Item Name,M.R.P,Closing Stock,Expiry",
      "CSV-1,Valid Item One,10.50,5,12/2028",
      "CSV-1,Duplicate In File,11,6,12/2028",
      ",Missing SKU,10,1,",
      "CSV-3,Bad Price,ten,1,",
      "CSV-4,Bad Qty,10,-3,",
      "CSV-5,Bad Date,10,3,31/31/2028",
    ].join("\n");
    const up = await s.agent.post(`${base}/imports`).set("x-csrf-token", s.csrf).attach("file", Buffer.from(csv), "billing-export.csv");
    expect(up.status).toBe(201);
    const map = up.body.suggestedMapping;
    expect(map).toMatchObject({ sku: "Item Code", brandName: "Item Name", mrp: "M.R.P", stockQuantity: "Closing Stock" });
    const body = { mode: "FULL", mapping: map };
    const pv = await post(s, `${base}/imports/${up.body.id}/preview`, body);
    expect(pv.body.summary.create).toBe(1);
    expect(pv.body.summary.errors).toBe(5);
    const msgs = pv.body.errors.map((e: { message: string }) => e.message).join(" | ");
    expect(msgs).toMatch(/SKU is required/);
    expect(msgs).toMatch(/[Dd]uplicate/);

    expect((await post(s, `${base}/imports/${up.body.id}/commit`, body)).status).toBe(400);
    const ok = await post(s, `${base}/imports/${up.body.id}/commit`, { ...body, skipInvalid: true });
    expect(ok.body).toMatchObject({ created: 1, errors: 5 });
    const report = await s.agent.get(`${base}/imports/${up.body.id}/errors.xlsx`).buffer(true);
    expect(report.status).toBe(200);
  });

  it("stock-only mode reports unknown SKUs", async () => {
    const csv = "SKU,Stock\nAMS-ORS21,11\nNOPE-404,3";
    const up = await s.agent.post(`${base}/imports`).set("x-csrf-token", s.csrf).attach("file", Buffer.from(csv), "stock.csv");
    const pv = await post(s, `${base}/imports/${up.body.id}/preview`, { mode: "STOCK_ONLY", mapping: { sku: "SKU", stockQuantity: "Stock" } });
    expect(pv.body.summary).toMatchObject({ update: 1, errors: 1 });
  });

  it("rejects files that are not spreadsheets", async () => {
    const res = await s.agent.post(`${base}/imports`).set("x-csrf-token", s.csrf).attach("file", Buffer.from("%PDF-1.4 fake"), "evil.xlsx");
    expect(res.status).toBe(400);
  });

  it("neutralises spreadsheet formula injection in exports", () => {
    expect(safeCell("=HYPERLINK(\"x\")")).toBe("'=HYPERLINK(\"x\")");
    expect(safeCell("+1")).toBe("'+1");
    expect(safeCell("Paracetamol")).toBe("Paracetamol");
  });

  it("exports CSV and XLSX", async () => {
    const csv = await s.agent.get(`${base}/export/medicines.csv`);
    expect(csv.status).toBe(200);
    expect(csv.text.split("\n")[0]).toContain("SKU");
    const xlsx = await s.agent.get(`${base}/export/medicines.xlsx`).buffer(true);
    expect(xlsx.status).toBe(200);
  });
});
