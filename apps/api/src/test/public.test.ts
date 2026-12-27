import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { as, getApp, post, prisma, resetDemo } from "./helpers.js";

const PRIVATE_KEYS = ["purchasePrice", "batchNumber", "batches", "supplierName", "expiryDate", "tenantId", "lowStockThreshold"];

describe("public pharmacy API", () => {
  beforeAll(resetDemo);

  it("returns the retail pharmacy profile with noindex for demo tenants", async () => {
    const res = await request(getApp()).get("/api/public/pharmacies/aarogya-medical-store");
    expect(res.status).toBe(200);
    expect(res.body.isDemo).toBe(true);
    expect(res.body.indexable).toBe(false);
    expect(res.body.licences.length).toBeGreaterThan(0);
    expect(JSON.stringify(res.body)).not.toMatch(/documentKey|passwordHash/);
  });

  it("exposes only allow-listed medicine fields for retail (no purchase price, no PTR/PTC)", async () => {
    const res = await request(getApp()).get("/api/public/pharmacies/aarogya-medical-store/medicines").query({ pageSize: 100 });
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    for (const item of res.body.items) {
      for (const k of PRIVATE_KEYS) expect(item).not.toHaveProperty(k);
      expect(item).not.toHaveProperty("ptr");
      expect(item).not.toHaveProperty("ptc");
      expect(item).toHaveProperty("stockQuantity"); // demo retail store opted in to showing quantities
    }
  });

  it("includes PTR/PTC for the hospital pharmacy", async () => {
    const res = await request(getApp()).get("/api/public/pharmacies/citycare-hospital-pharmacy/medicines").query({ pageSize: 100 });
    expect(res.body.items.some((i: { ptr?: string }) => i.ptr)).toBe(true);
    for (const item of res.body.items) expect(item).not.toHaveProperty("purchasePrice");
    const pl = await request(getApp()).get("/api/public/pharmacies/citycare-hospital-pharmacy/price-list");
    expect(pl.status).toBe(200);
  });

  it("searches and filters the published list", async () => {
    const res = await request(getApp()).get("/api/public/pharmacies/aarogya-medical-store/medicines").query({ q: "paracetamol" });
    expect(res.body.items.every((i: { brandName: string; genericName: string | null }) => /paracetamol/i.test(`${i.brandName} ${i.genericName}`))).toBe(true);
  });

  it("returns 404 for unknown slugs and unpublished websites", async () => {
    expect((await request(getApp()).get("/api/public/pharmacies/does-not-exist")).status).toBe(404);
    const t = await prisma.tenant.findFirstOrThrow({ where: { slug: "citycare-hospital-pharmacy" } });
    await prisma.websiteSettings.update({ where: { tenantId: t.id }, data: { isPublished: false } });
    expect((await request(getApp()).get("/api/public/pharmacies/citycare-hospital-pharmacy")).status).toBe(404);
    await prisma.websiteSettings.update({ where: { tenantId: t.id }, data: { isPublished: true } });
  });

  it("only shows pharmacist photos when authorisation is recorded", async () => {
    const t = await prisma.tenant.findFirstOrThrow({ where: { slug: "aarogya-medical-store" } });
    await prisma.pharmacist.updateMany({ where: { tenantId: t.id }, data: { photoConsentAt: null } });
    const res = await request(getApp()).get("/api/public/pharmacies/aarogya-medical-store");
    expect(res.body.pharmacists.every((p: { photoUrl: string | null }) => p.photoUrl === null)).toBe(true);
  });

  it("sitemap never lists demo or non-indexable pharmacies", async () => {
    const res = await request(getApp()).get("/api/public/sitemap");
    expect(res.body.items.map((i: { slug: string }) => i.slug)).not.toContain("aarogya-medical-store");
  });

  it("QR codes target the configured public base URL, not localhost", async () => {
    const s = await as.owner();
    const res = await s.agent.get(`/api/tenants/${s.tenantId}/qr`);
    expect(res.body.url).toBe("https://pharmasetu.test/p/aarogya-medical-store");
    const png = await s.agent.get(`/api/tenants/${s.tenantId}/qr.png`).buffer(true);
    expect(png.headers["content-type"]).toBe("image/png");
    const pdf = await s.agent.get(`/api/tenants/${s.tenantId}/qr/poster.pdf`).buffer(true);
    expect(pdf.status).toBe(200);
    expect(pdf.body.subarray(0, 4).toString()).toBe("%PDF");
  });

  it("accepts leads only with explicit consent and silently drops honeypot submissions", async () => {
    const noConsent = await request(getApp()).post("/api/public/leads").send({ name: "No Consent", phone: "+91 90000 11110" });
    expect(noConsent.status).toBe(400);
    expect(await prisma.leadRequest.count({ where: { name: "No Consent" } })).toBe(0);

    const name = `Test Lead ${Date.now()}`;
    const ok = await request(getApp()).post("/api/public/leads").send({ name, phone: "+91 90000 11111", consent: true });
    expect(ok.status).toBe(201);
    const stored = await prisma.leadRequest.findFirstOrThrow({ where: { name } });
    expect(stored.consentAt).not.toBeNull();
    expect(stored.source).toBe("contact");

    const bot = await request(getApp()).post("/api/public/leads").send({ name: "Bot", phone: "+91 90000 22222", website: "x", consent: true });
    expect(bot.status).toBe(400); // honeypot must be empty — schema rejects any value
    expect(await prisma.leadRequest.count({ where: { name: "Bot" } })).toBe(0);
  });

  it("stores website-preview leads with their non-sensitive context", async () => {
    const previewName = `Preview Owner ${Date.now()}`;
    const res = await request(getApp()).post("/api/public/leads").send({
      name: previewName, phone: "+91 90000 33333", district: "Lucknow", preferredLanguage: "hi", source: "preview", consent: true,
      details: { storeName: "Sharma Medical Store", city: "Lucknow", theme: "modern", color: "#075E45" },
    });
    expect(res.status).toBe(201);
    const lead = await prisma.leadRequest.findFirstOrThrow({ where: { name: previewName } });
    expect(lead).toMatchObject({ district: "Lucknow", preferredLanguage: "hi", source: "preview" });
    expect(lead.details).toMatchObject({ storeName: "Sharma Medical Store", theme: "modern" });
    const bad = await request(getApp()).post("/api/public/leads").send({ name: "X Y", phone: "+91 90000 44444", consent: true, details: { color: "red" } });
    expect(bad.status).toBe(400);
  });

  it("offers a sample counter poster for demo pharmacies only", async () => {
    const pdf = await request(getApp()).get("/api/public/pharmacies/aarogya-medical-store/sample-poster.pdf").buffer(true);
    expect(pdf.status).toBe(200);
    expect(pdf.body.subarray(0, 4).toString()).toBe("%PDF");
    const t = await prisma.tenant.findFirstOrThrow({ where: { slug: "aarogya-medical-store" } });
    await prisma.tenant.update({ where: { id: t.id }, data: { isDemo: false } });
    expect((await request(getApp()).get("/api/public/pharmacies/aarogya-medical-store/sample-poster.pdf")).status).toBe(404);
    await prisma.tenant.update({ where: { id: t.id }, data: { isDemo: true } });
  });

  it("licence documents are private: never public, downloadable only by the tenant", async () => {
    const s = await as.owner();
    const lic = await s.agent.get(`/api/tenants/${s.tenantId}/licences`);
    const id = lic.body.items[0].id;
    const pdf = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
    const up = await s.agent.post(`/api/tenants/${s.tenantId}/licences/${id}/document`).set("x-csrf-token", s.csrf).attach("file", pdf, "licence.pdf");
    expect(up.status).toBe(200);
    const row = await prisma.pharmacyLicence.findUniqueOrThrow({ where: { id } });
    expect(row.documentKey).toMatch(/^private\//);
    expect((await request(getApp()).get(`/uploads/${row.documentKey}`)).status).toBe(404);
    const h = await as.hospital();
    expect((await h.agent.get(`/api/tenants/${s.tenantId}/licences/${id}/document`)).status).toBe(404);
    expect((await s.agent.get(`/api/tenants/${s.tenantId}/licences/${id}/document`)).status).toBe(200);
    void post;
  });
});
