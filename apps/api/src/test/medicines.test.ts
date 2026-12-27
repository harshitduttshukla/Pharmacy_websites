import { beforeAll, describe, expect, it } from "vitest";
import { as, del, post, prisma, put, resetDemo, type Session } from "./helpers.js";

describe("medicine management", () => {
  let s: Session;
  let base: string;
  let createdId: string;

  beforeAll(async () => {
    await resetDemo();
    s = await as.owner();
    base = `/api/tenants/${s.tenantId}`;
  });

  const valid = { sku: "TEST-001", brandName: "Test Paracetamol 650 mg Tablet", genericName: "Paracetamol", strength: "650 mg", dosageForm: "Tablet", packSize: "Strip of 15", mrp: "32.50", sellingPrice: "30", purchasePrice: "21.10", stockQuantity: 40, lowStockThreshold: 10, expiryDate: "2028-01-31", batchNumber: "TB001" };

  it("creates a medicine with an opening-stock transaction", async () => {
    const res = await post(s, `${base}/medicines`, valid);
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(res.body.availability).toBe("IN_STOCK");
    expect(res.body.mrp).toBe("32.50");
    createdId = res.body.id;
    const txns = await prisma.inventoryTransaction.findMany({ where: { medicineId: createdId } });
    expect(txns).toHaveLength(1);
    expect(txns[0]!.type).toBe("INITIAL");
  });

  it("validates input with field errors", async () => {
    const res = await post(s, `${base}/medicines`, { ...valid, sku: "", mrp: "abc", stockQuantity: -1 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Object.keys(res.body.error.details.fieldErrors)).toEqual(expect.arrayContaining(["sku", "mrp", "stockQuantity"]));
  });

  it("rejects selling price above MRP", async () => {
    const res = await post(s, `${base}/medicines`, { ...valid, sku: "TEST-002", sellingPrice: "99" });
    expect(res.status).toBe(400);
    expect(res.body.error.details.fieldErrors.sellingPrice).toBe("Cannot exceed MRP");
  });

  it("rejects a duplicate SKU within the same pharmacy", async () => {
    const res = await post(s, `${base}/medicines`, valid);
    expect(res.status).toBe(409);
  });

  it("detects potential duplicates by brand + strength + pack", async () => {
    const res = await s.agent.get(`${base}/medicines/duplicates`).query({ brandName: valid.brandName, strength: valid.strength, packSize: valid.packSize });
    expect(res.status).toBe(200);
    expect(res.body.items.map((i: { id: string }) => i.id)).toContain(createdId);
  });

  it("lists with search, filter, sort and pagination", async () => {
    const res = await s.agent.get(`${base}/medicines`).query({ q: "paracetamol", sort: "mrp", dir: "desc", pageSize: 5 });
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeLessThanOrEqual(5);
    expect(res.body.total).toBeGreaterThanOrEqual(2);
    const mrps = res.body.items.map((i: { mrp: string }) => Number(i.mrp));
    expect([...mrps].sort((a, b) => b - a)).toEqual(mrps);
    const out = await s.agent.get(`${base}/medicines`).query({ availability: "OUT_OF_STOCK", pageSize: 200 });
    expect(out.body.items.every((i: { availability: string }) => i.availability === "OUT_OF_STOCK")).toBe(true);
  });

  it("updates details and recomputes availability", async () => {
    const res = await put(s, `${base}/medicines/${createdId}`, { stockQuantity: 3, mrp: "33.00" });
    expect(res.status).toBe(200);
    expect(res.body.availability).toBe("LOW_STOCK");
    expect(res.body.mrp).toBe("33.00");
  });

  it("adjusts stock with SET and DELTA and refuses negative stock", async () => {
    expect((await post(s, `${base}/medicines/${createdId}/stock`, { mode: "SET", quantity: 0 })).body.availability).toBe("OUT_OF_STOCK");
    expect((await post(s, `${base}/medicines/${createdId}/stock`, { mode: "DELTA", quantity: 25 })).body.stockQuantity).toBe(25);
    expect((await post(s, `${base}/medicines/${createdId}/stock`, { mode: "DELTA", quantity: -100 })).status).toBe(400);
    const txns = await prisma.inventoryTransaction.count({ where: { medicineId: createdId } });
    expect(txns).toBeGreaterThanOrEqual(4);
  });

  it("archives and restores", async () => {
    expect((await post(s, `${base}/medicines/${createdId}/archive`)).status).toBe(200);
    const active = await s.agent.get(`${base}/medicines`).query({ q: "TEST-001" });
    expect(active.body.total).toBe(0);
    const archived = await s.agent.get(`${base}/medicines`).query({ q: "TEST-001", status: "archived" });
    expect(archived.body.total).toBe(1);
    expect((await post(s, `${base}/medicines/${createdId}/restore`)).status).toBe(200);
  });

  it("bulk-updates stock in one transaction", async () => {
    const two = await prisma.medicine.findMany({ where: { tenantId: s.tenantId!, archivedAt: null }, take: 2 });
    const res = await post(s, `${base}/medicines/bulk`, { action: "setStock", items: two.map((m) => ({ id: m.id, stockQuantity: 77 })) });
    expect(res.status).toBe(200);
    expect(res.body.affected).toBe(2);
    const after = await prisma.medicine.findMany({ where: { id: { in: two.map((m) => m.id) } } });
    expect(after.every((m) => m.stockQuantity === 77)).toBe(true);
  });

  it("manages categories", async () => {
    const c = await post(s, `${base}/categories`, { name: "Test Category" });
    expect(c.status).toBe(201);
    expect((await post(s, `${base}/medicines/bulk`, { action: "setCategory", ids: [createdId], categoryId: c.body.id })).body.affected).toBe(1);
    expect((await del(s, `${base}/categories/${c.body.id}`)).status).toBe(200);
    expect((await prisma.medicine.findUniqueOrThrow({ where: { id: createdId } })).categoryId).toBeNull();
  });
});
