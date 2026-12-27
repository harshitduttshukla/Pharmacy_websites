import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { DEMO_ACCOUNTS } from "../seed/demo.js";
import { as, getApp, login, post, prisma, resetDemo } from "./helpers.js";

const cookieValue = (cookies: string[], name: string) => cookies.find((c) => c.startsWith(`${name}=`))?.split(";")[0]?.slice(name.length + 1) ?? "";

describe("authentication", () => {
  beforeAll(resetDemo);

  it("signs in with valid credentials and sets HttpOnly cookies", async () => {
    const res = await request(getApp()).post("/api/auth/login").send({ email: DEMO_ACCOUNTS.owner.email, password: DEMO_ACCOUNTS.owner.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(DEMO_ACCOUNTS.owner.email);
    expect(res.body.memberships[0].role).toBe("OWNER");
    const cookies = ([] as string[]).concat(res.headers["set-cookie"]);
    const access = cookies.find((c) => c.startsWith("ps_access="))!;
    const refresh = cookies.find((c) => c.startsWith("ps_refresh="))!;
    expect(access).toMatch(/HttpOnly/i);
    expect(refresh).toMatch(/HttpOnly/i);
    expect(refresh).toMatch(/Path=\/api\/auth/);
    expect(cookies.find((c) => c.startsWith("ps_csrf="))).not.toMatch(/HttpOnly/i);
    expect(JSON.stringify(res.body)).not.toContain("passwordHash");
  });

  it("rejects a wrong password and an unknown email with the same generic error", async () => {
    const a = await request(getApp()).post("/api/auth/login").send({ email: DEMO_ACCOUNTS.owner.email, password: "WrongPassword1" });
    const b = await request(getApp()).post("/api/auth/login").send({ email: "nobody@example.com", password: "WrongPassword1" });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.error.message).toBe(b.body.error.message);
  });

  it("locks the account after 5 failed attempts", async () => {
    const email = DEMO_ACCOUNTS.staff.email;
    for (let i = 0; i < 5; i++) await request(getApp()).post("/api/auth/login").send({ email, password: "WrongPassword1" });
    const res = await request(getApp()).post("/api/auth/login").send({ email, password: DEMO_ACCOUNTS.staff.password });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe("ACCOUNT_LOCKED");
    await prisma.user.update({ where: { email }, data: { lockedUntil: null, failedLogins: 0 } });
  });

  it("requires authentication for /me and tenant routes", async () => {
    expect((await request(getApp()).get("/api/auth/me")).status).toBe(401);
    const t = await prisma.tenant.findFirstOrThrow({ where: { slug: "aarogya-medical-store" } });
    expect((await request(getApp()).get(`/api/tenants/${t.id}/medicines`)).status).toBe(401);
  });

  it("rejects state-changing requests without a CSRF token", async () => {
    const s = await as.owner();
    const noToken = await s.agent.post(`/api/tenants/${s.tenantId}/categories`).send({ name: "CSRF Test" });
    expect(noToken.status).toBe(403);
    expect(noToken.body.error.code).toBe("CSRF");
    const ok = await post(s, `/api/tenants/${s.tenantId}/categories`, { name: "CSRF Test" });
    expect(ok.status).toBe(201);
  });

  it("rotates refresh tokens and revokes the family when an old token is replayed", async () => {
    const first = await request(getApp()).post("/api/auth/login").send({ email: DEMO_ACCOUNTS.hospital.email, password: DEMO_ACCOUNTS.hospital.password });
    const c1 = ([] as string[]).concat(first.headers["set-cookie"]);
    const oldRefresh = cookieValue(c1, "ps_refresh");
    const csrf = cookieValue(c1, "ps_csrf");

    const r1 = await request(getApp()).post("/api/auth/refresh").set("Cookie", [`ps_refresh=${oldRefresh}`, `ps_csrf=${csrf}`]).set("x-csrf-token", csrf);
    expect(r1.status).toBe(200);
    const newRefresh = cookieValue(([] as string[]).concat(r1.headers["set-cookie"]), "ps_refresh");
    expect(newRefresh).not.toBe(oldRefresh);

    // Simulate the replay window having passed, then replay the rotated-out token.
    await prisma.refreshSession.updateMany({ where: { revokeReason: "rotated", replacedById: { not: null } }, data: { revokedAt: new Date(Date.now() - 60_000) } });
    const replay = await request(getApp()).post("/api/auth/refresh").set("Cookie", [`ps_refresh=${oldRefresh}`, `ps_csrf=${csrf}`]).set("x-csrf-token", csrf);
    expect(replay.status).toBe(401);
    // The legitimate new token is now revoked too.
    const after = await request(getApp()).post("/api/auth/refresh").set("Cookie", [`ps_refresh=${newRefresh}`, `ps_csrf=${csrf}`]).set("x-csrf-token", csrf);
    expect(after.status).toBe(401);
  });

  it("logout revokes the session immediately (access token no longer accepted)", async () => {
    const s = await as.owner();
    expect((await s.agent.get("/api/auth/me")).status).toBe(200);
    expect((await post(s, "/api/auth/logout")).status).toBe(200);
    // Re-send the old access cookie explicitly: the session family is revoked server-side.
    const cookieJar = await prisma.refreshSession.findFirst({ where: { userId: s.userId }, orderBy: { createdAt: "desc" } });
    expect(cookieJar?.revokedAt).not.toBeNull();
    expect((await s.agent.get("/api/auth/me")).status).toBe(401);
  });

  it("blocks password changes for demo accounts", async () => {
    const s = await as.owner();
    const res = await post(s, "/api/auth/change-password", { currentPassword: DEMO_ACCOUNTS.owner.password, newPassword: "AnotherPass123" });
    expect(res.status).toBe(403);
  });

  it("platform admin is not implicitly a member of any pharmacy", async () => {
    const s = await as.admin();
    expect(s.tenantId).toBeNull();
    const t = await prisma.tenant.findFirstOrThrow({ where: { slug: "aarogya-medical-store" } });
    expect((await s.agent.get(`/api/tenants/${t.id}/medicines`)).status).toBe(404);
  });

  it("non-admins cannot reach admin routes", async () => {
    const s = await login(DEMO_ACCOUNTS.owner.email, DEMO_ACCOUNTS.owner.password);
    expect((await s.agent.get("/api/admin/tenants")).status).toBe(403);
  });
});
