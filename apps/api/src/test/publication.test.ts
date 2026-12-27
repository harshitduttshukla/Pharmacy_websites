import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { as, getApp, post, prisma, resetDemo, type Session } from "./helpers.js";

describe("weekly stock publication", () => {
  let s: Session;
  let base: string;

  beforeAll(async () => {
    await resetDemo();
    s = await as.owner();
    base = `/api/tenants/${s.tenantId}`;
  });

  it("previews draft changes against the last snapshot", async () => {
    const res = await s.agent.get(`${base}/publications/preview`);
    expect(res.status).toBe(200);
    expect(res.body.counts.itemCount).toBeGreaterThan(50);
    expect(res.body.diff.changed.length).toBeGreaterThan(0); // seeded draft changes
    expect(res.body.items[0]).not.toHaveProperty("purchasePrice");
  });

  it("requires explicit confirmation", async () => {
    expect((await post(s, `${base}/publications`, {})).status).toBe(400);
    expect((await post(s, `${base}/publications`, { confirm: false })).status).toBe(400);
  });

  it("public site only changes after publishing", async () => {
    const m = await prisma.medicine.findFirstOrThrow({ where: { tenantId: s.tenantId!, sku: "AMS-PCM500" } });
    await post(s, `${base}/medicines/${m.id}/stock`, { mode: "SET", quantity: 0 });
    const beforeItem = (await request(getApp()).get(`/api/public/pharmacies/aarogya-medical-store/medicines/${m.slug}`)).body.item;
    expect(beforeItem.availability).not.toBe("OUT_OF_STOCK");

    const res = await post(s, `${base}/publications`, { confirm: true, note: "Test publication" });
    expect(res.status).toBe(201);
    expect(res.body.freshness.state).toBe("CURRENT");
    const afterItem = (await request(getApp()).get(`/api/public/pharmacies/aarogya-medical-store/medicines/${m.slug}`)).body.item;
    expect(afterItem.availability).toBe("OUT_OF_STOCK");
  });

  it("snapshots are immutable at the database level", async () => {
    const p = await prisma.stockPublication.findFirstOrThrow({ where: { tenantId: s.tenantId! }, orderBy: { publishedAt: "desc" } });
    await expect(prisma.$executeRaw`UPDATE "StockPublication" SET "itemCount" = 0 WHERE id = ${p.id}`).rejects.toThrow();
    await expect(prisma.$executeRaw`UPDATE "StockPublicationItem" SET "stockQuantity" = 999 WHERE "publicationId" = ${p.id}`).rejects.toThrow();
  });

  it("history lists snapshots newest first, with paginated items", async () => {
    const list = await s.agent.get(`${base}/publications`);
    expect(list.body.items[0].note).toBe("Test publication");
    const detail = await s.agent.get(`${base}/publications/${list.body.items[0].id}`).query({ pageSize: 10 });
    expect(detail.status).toBe(200);
    expect(detail.body.items).toHaveLength(10);
  });

  it("the overdue hospital demo reports OVERDUE freshness", async () => {
    const h = await as.hospital();
    const res = await h.agent.get(`/api/tenants/${h.tenantId}/publications`);
    expect(res.body.freshness.state).toBe("OVERDUE");
    const pub = await request(getApp()).get("/api/public/pharmacies/citycare-hospital-pharmacy");
    expect(pub.body.freshness.state).toBe("OVERDUE");
  });
});
