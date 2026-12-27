import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS } from "../seed/demo.js";
import { as, getApp, post, prisma, put, resetDemo, type Session } from "./helpers.js";

describe("platform administration", () => {
  let admin: Session;
  let citycareId: string;

  beforeAll(async () => {
    await resetDemo();
    admin = await as.admin();
    citycareId = (await prisma.tenant.findFirstOrThrow({ where: { slug: "citycare-hospital-pharmacy" } })).id;
  });

  it("returns live stats and tenant list without private inventory", async () => {
    const stats = await admin.agent.get("/api/admin/stats");
    expect(stats.body.tenants.total).toBeGreaterThanOrEqual(2);
    const detail = await admin.agent.get(`/api/admin/tenants/${citycareId}`);
    expect(detail.status).toBe(200);
    expect(JSON.stringify(detail.body)).not.toMatch(/purchasePrice/);
  });

  it("creates a pharmacy with an owner, then the owner can sign in", async () => {
    const res = await post(admin, "/api/admin/tenants", { name: "Test New Pharmacy", slug: "test-new-pharmacy", type: "RETAIL", ownerName: "Test Owner", ownerEmail: "test.owner@example.com", ownerPassword: "TestOwner2026x", planKey: "RETAIL_STARTER" });
    expect(res.status).toBe(201);
    const dup = await post(admin, "/api/admin/tenants", { name: "Dup", slug: "test-new-pharmacy", type: "RETAIL", ownerName: "X Y", ownerEmail: "x@example.com", ownerPassword: "TestOwner2026x" });
    expect(dup.status).toBe(409);
    const login = await request(getApp()).post("/api/auth/login").send({ email: "test.owner@example.com", password: "TestOwner2026x" });
    expect(login.status).toBe(200);
    expect(login.body.memberships[0].tenantSlug).toBe("test-new-pharmacy");
    await prisma.tenant.delete({ where: { slug: "test-new-pharmacy" } });
    await prisma.user.delete({ where: { email: "test.owner@example.com" } });
  });

  it("suspension blocks sign-in, revokes sessions, hides the public site; reactivation restores", async () => {
    const owner = await as.hospital();
    expect((await owner.agent.get(`/api/tenants/${citycareId}/dashboard`)).status).toBe(200);

    expect((await post(admin, `/api/admin/tenants/${citycareId}/suspend`, { reason: "Test suspension" })).status).toBe(200);
    expect((await owner.agent.get(`/api/tenants/${citycareId}/dashboard`)).status).toBe(401);
    const relogin = await request(getApp()).post("/api/auth/login").send({ email: DEMO_ACCOUNTS.hospital.email, password: DEMO_ACCOUNTS.hospital.password });
    expect(relogin.status).toBe(403);
    expect(relogin.body.error.code).toBe("TENANT_SUSPENDED");
    expect((await request(getApp()).get("/api/public/pharmacies/citycare-hospital-pharmacy")).status).toBe(404);

    expect((await post(admin, `/api/admin/tenants/${citycareId}/activate`)).status).toBe(200);
    expect((await request(getApp()).post("/api/auth/login").send({ email: DEMO_ACCOUNTS.hospital.email, password: DEMO_ACCOUNTS.hospital.password })).status).toBe(200);
  });

  it("manually assigns subscriptions and keeps history; expired plans restrict features but not disclosures", async () => {
    const res = await post(admin, "/api/admin/subscriptions", { tenantId: citycareId, planKey: "HOSPITAL", status: "ACTIVE", startsAt: "2025-01-01", endsAt: "2025-06-01", graceDays: 0 });
    expect(res.status).toBe(201);
    const subs = await prisma.subscription.count({ where: { tenantId: citycareId } });
    expect(subs).toBeGreaterThanOrEqual(2);
    const owner = await as.hospital();
    const sub = await owner.agent.get(`/api/tenants/${citycareId}/subscription`);
    expect(sub.body.status).toBe("EXPIRED");
    expect(sub.body.restricted).toBe(true);
    // Import is a paid feature → blocked; the public page stays available.
    const up = await owner.agent.post(`/api/tenants/${citycareId}/imports`).set("x-csrf-token", owner.csrf).attach("file", Buffer.from("SKU,Stock\nA,1"), "s.csv");
    expect(up.status).toBe(402);
    expect((await request(getApp()).get("/api/public/pharmacies/citycare-hospital-pharmacy")).status).toBe(200);
  });

  it("disabling a user revokes their access", async () => {
    const staff = await as.staff();
    expect((await post(admin, `/api/admin/users/${staff.userId}/disable`)).status).toBe(200);
    expect((await staff.agent.get("/api/auth/me")).status).toBe(401);
    expect((await post(admin, `/api/admin/users/${staff.userId}/enable`)).status).toBe(200);
  });

  it("updates configurable licence types", async () => {
    const current = (await admin.agent.get("/api/admin/settings")).body.licenceTypes;
    const res = await put(admin, "/api/admin/settings/licence-types", { licenceTypes: [...current, { key: "TEST_TYPE", label: "Test type", description: "" }] });
    expect(res.status).toBe(200);
    expect(res.body.licenceTypes.some((t: { key: string }) => t.key === "TEST_TYPE")).toBe(true);
    await prisma.platformSetting.deleteMany({ where: { key: "licenceTypes" } });
  });
});
