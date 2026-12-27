import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { as, del, getApp, post, prisma, put, resetDemo, type Session } from "./helpers.js";

// Smallest valid PNG (1×1, transparent). Uploads are sniffed by magic bytes, so it must be a real image.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
const RETAIL = "aarogya-medical-store";
const WEBSITE_KEYS = ["primaryColor", "secondaryColor", "heroHeading", "heroHeadingHi", "heroDescription", "heroDescriptionHi", "theme", "tagline", "taglineHi", "seoTitle", "seoDescription", "isPublished", "allowIndexing"] as const;

const pub = (path: string) => request(getApp()).get(`/api/public/pharmacies/${path}`);

describe("V3: website designs, store photos, related items and lead conversion", () => {
  let owner: Session;
  let base: string;

  beforeAll(async () => {
    await resetDemo();
    owner = await as.owner();
    base = `/api/tenants/${owner.tenantId}`;
  });

  /** Saves website settings without touching anything else (the PUT replaces the whole settings object). */
  async function saveWebsite(patch: Record<string, unknown>) {
    const current = (await owner.agent.get(`${base}/website`)).body as Record<string, unknown>;
    const body = Object.fromEntries(WEBSITE_KEYS.map((k) => [k, current[k] ?? undefined]));
    return put(owner, `${base}/website`, { ...body, ...patch });
  }

  it("persists the chosen design and shows it on the public site; rejects unknown designs", async () => {
    expect((await pub(RETAIL)).body.website.theme).toBe("classic");
    const res = await saveWebsite({ theme: "premium", tagline: "Trusted since 1998", taglineHi: "1998 से भरोसेमंद" });
    expect(res.status).toBe(200);
    expect(res.body.theme).toBe("premium");
    const site = (await pub(RETAIL)).body;
    expect(site.website.theme).toBe("premium");
    expect(site.website.tagline).toBe("Trusted since 1998");
    // Saving the design must not switch the public website off.
    expect(site.website).toBeTruthy();

    const bad = await saveWebsite({ theme: "neon" });
    expect(bad.status).toBe(400);
    expect((await pub(RETAIL)).body.website.theme).toBe("premium");
    await saveWebsite({ theme: "classic", tagline: null, taglineHi: null });
  });

  it("adds, captions and removes store photos, and the public site shows them", async () => {
    const before = (await owner.agent.get(`${base}/website`)).body.gallery.length as number;
    const up = await owner.agent.post(`${base}/website/gallery`).set("x-csrf-token", owner.csrf).field("caption", "Counter").field("captionHi", "काउंटर").attach("file", PNG, "counter.png");
    expect(up.status).toBe(201);
    const added = up.body.gallery.at(-1);
    expect(added).toMatchObject({ caption: "Counter", captionHi: "काउंटर" });
    expect(added.url).toMatch(/\.png$/);
    expect(up.body.gallery).toHaveLength(before + 1);

    const shown = (await pub(RETAIL)).body.website.gallery as { id: string; caption: string | null }[];
    expect(shown.some((g) => g.id === added.id && g.caption === "Counter")).toBe(true);

    const cap = await put(owner, `${base}/website/gallery/${added.id}`, { caption: "Billing counter" });
    expect(cap.status).toBe(200);
    expect(cap.body.gallery.find((g: { id: string }) => g.id === added.id).caption).toBe("Billing counter");

    const rm = await del(owner, `${base}/website/gallery/${added.id}`);
    expect(rm.status).toBe(200);
    expect(rm.body.gallery).toHaveLength(before);
    expect((await del(owner, `${base}/website/gallery/${added.id}`)).status).toBe(404);
  });

  it("rejects non-image store photos, even when renamed to .png", async () => {
    const res = await owner.agent.post(`${base}/website/gallery`).set("x-csrf-token", owner.csrf).attach("file", Buffer.from("%PDF-1.4 not an image"), { filename: "photo.png", contentType: "image/png" });
    expect(res.status).toBe(400);
  });

  it("does not let another pharmacy's owner change this store's photos or design", async () => {
    const other = await as.hospital();
    const up = await other.agent.post(`${base}/website/gallery`).set("x-csrf-token", other.csrf).attach("file", PNG, "x.png");
    expect([403, 404]).toContain(up.status);
    const theme = await put(other, `${base}/website`, { theme: "modern" });
    expect([403, 404]).toContain(theme.status);
    expect((await pub(RETAIL)).body.website.theme).toBe("classic");
  });

  it("returns other in-stock items from the same category on a product page", async () => {
    const list = (await pub(`${RETAIL}/medicines`).query({ pageSize: 100 })).body.items as { slug: string; categorySlug: string | null }[];
    const withCat = list.find((m) => m.categorySlug && list.filter((x) => x.categorySlug === m.categorySlug).length > 3)!;
    const res = await pub(`${RETAIL}/medicines/${withCat.slug}`);
    expect(res.status).toBe(200);
    const same = res.body.sameCategory as { slug: string; categorySlug: string; availability: string; purchasePrice?: unknown }[];
    expect(same.length).toBeGreaterThan(0);
    expect(same.length).toBeLessThanOrEqual(8);
    for (const m of same) {
      expect(m.categorySlug).toBe(withCat.categorySlug);
      expect(m.slug).not.toBe(withCat.slug);
      expect(m.availability).not.toBe("OUT_OF_STOCK");
      expect(m).not.toHaveProperty("purchasePrice");
    }
  });

  it("lets the platform admin turn a preview lead into a pharmacy with the chosen design, once", async () => {
    const admin = await as.admin();
    const lead = await prisma.leadRequest.create({
      data: { name: "Test Lead Owner", phone: "+919000000000", pharmacyName: "Lead Test Medicos", city: "Prayagraj", pharmacyType: "RETAIL", source: "preview", details: { storeName: "Lead Test Medicos", theme: "modern", color: "#1D4ED8" } },
    });
    const body = { name: "Lead Test Medicos", slug: "lead-test-medicos", type: "RETAIL", city: "Prayagraj", ownerName: "Test Lead Owner", ownerEmail: "lead.owner@example.com", ownerPassword: "LeadOwner2026x", theme: "modern", primaryColor: "#1D4ED8", leadId: lead.id };

    // Only the platform admin may create pharmacies.
    expect((await post(owner, "/api/admin/tenants", body)).status).toBe(403);
    expect((await post(admin, "/api/admin/tenants", { ...body, leadId: "missing-lead" })).status).toBe(400);

    const res = await post(admin, "/api/admin/tenants", body);
    expect(res.status).toBe(201);
    const ws = await prisma.websiteSettings.findUniqueOrThrow({ where: { tenantId: res.body.id } });
    expect(ws.theme).toBe("modern");
    expect(ws.primaryColor.toLowerCase()).toBe("#1d4ed8");
    const after = await prisma.leadRequest.findUniqueOrThrow({ where: { id: lead.id } });
    expect(after.status).toBe("CONVERTED");
    expect((after.details as Record<string, unknown>).convertedTenantId).toBe(res.body.id);
    expect((after.details as Record<string, unknown>).storeName).toBe("Lead Test Medicos");

    const again = await post(admin, "/api/admin/tenants", { ...body, slug: "lead-test-medicos-2", ownerEmail: "lead.owner2@example.com" });
    expect(again.status).toBe(409);
    expect(await prisma.tenant.count({ where: { slug: "lead-test-medicos-2" } })).toBe(0);

    await prisma.tenant.delete({ where: { slug: "lead-test-medicos" } });
    await prisma.user.delete({ where: { email: "lead.owner@example.com" } });
    await prisma.leadRequest.delete({ where: { id: lead.id } });
  });
});
