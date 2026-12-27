import { beforeAll, describe, expect, it } from "vitest";
import { as, post, prisma, put, resetDemo, type Session } from "./helpers.js";

describe("roles, permissions and tenant isolation", () => {
  let owner: Session, staff: Session, hospital: Session;
  let aarogyaId: string, citycareId: string;

  beforeAll(async () => {
    await resetDemo();
    [owner, staff, hospital] = await Promise.all([as.owner(), as.staff(), as.hospital()]);
    aarogyaId = owner.tenantId!;
    citycareId = hospital.tenantId!;
  });

  it("cannot read another pharmacy's data (404, not 403, to avoid disclosure)", async () => {
    expect((await owner.agent.get(`/api/tenants/${citycareId}/medicines`)).status).toBe(404);
    expect((await owner.agent.get(`/api/tenants/${citycareId}/dashboard`)).status).toBe(404);
    expect((await hospital.agent.get(`/api/tenants/${aarogyaId}/licences`)).status).toBe(404);
  });

  it("prevents IDOR: another tenant's medicine id is not found through your own tenant path", async () => {
    const foreign = await prisma.medicine.findFirstOrThrow({ where: { tenantId: citycareId } });
    expect((await owner.agent.get(`/api/tenants/${aarogyaId}/medicines/${foreign.id}`)).status).toBe(404);
    const upd = await put(owner, `/api/tenants/${aarogyaId}/medicines/${foreign.id}`, { stockQuantity: 1 });
    expect(upd.status).toBe(404);
    const unchanged = await prisma.medicine.findUniqueOrThrow({ where: { id: foreign.id } });
    expect(unchanged.stockQuantity).toBe(foreign.stockQuantity);
  });

  it("bulk actions silently ignore ids from other tenants", async () => {
    const foreign = await prisma.medicine.findFirstOrThrow({ where: { tenantId: citycareId, archivedAt: null } });
    const res = await post(owner, `/api/tenants/${aarogyaId}/medicines/bulk`, { action: "archive", ids: [foreign.id] });
    expect(res.status).toBe(200);
    expect(res.body.affected).toBe(0);
    expect((await prisma.medicine.findUniqueOrThrow({ where: { id: foreign.id } })).archivedAt).toBeNull();
  });

  it("staff can edit medicines and prepare publications", async () => {
    const m = await prisma.medicine.findFirstOrThrow({ where: { tenantId: aarogyaId, archivedAt: null } });
    const res = await post(staff, `/api/tenants/${aarogyaId}/medicines/${m.id}/stock`, { mode: "SET", quantity: 42 });
    expect(res.status).toBe(200);
    expect(res.body.stockQuantity).toBe(42);
    expect((await staff.agent.get(`/api/tenants/${aarogyaId}/publications/preview`)).status).toBe(200);
  });

  it("staff cannot publish without the grant, manage staff, or change settings", async () => {
    expect((await post(staff, `/api/tenants/${aarogyaId}/publications`, { confirm: true })).status).toBe(403);
    expect((await staff.agent.get(`/api/tenants/${aarogyaId}/staff`)).status).toBe(403);
    expect((await put(staff, `/api/tenants/${aarogyaId}/settings`, { publishCycleDays: 7, dueSoonDays: 2 })).status).toBe(403);
  });

  it("owner can grant publish permission to staff, which then takes effect", async () => {
    const list = await owner.agent.get(`/api/tenants/${aarogyaId}/staff`);
    const staffRow = list.body.items.find((m: { role: string }) => m.role === "STAFF");
    expect((await put(owner, `/api/tenants/${aarogyaId}/staff/${staffRow.membershipId}`, { canPublish: true })).status).toBe(200);
    const publish = await post(staff, `/api/tenants/${aarogyaId}/publications`, { confirm: true, note: "Staff publish" });
    expect(publish.status).toBe(201);
    await put(owner, `/api/tenants/${aarogyaId}/staff/${staffRow.membershipId}`, { canPublish: false });
    expect((await post(staff, `/api/tenants/${aarogyaId}/publications`, { confirm: true })).status).toBe(403);
  });

  it("owners cannot change the owner membership through the staff endpoint", async () => {
    const list = await owner.agent.get(`/api/tenants/${aarogyaId}/staff`);
    const ownerRow = list.body.items.find((m: { role: string }) => m.role === "OWNER");
    expect((await put(owner, `/api/tenants/${aarogyaId}/staff/${ownerRow.membershipId}`, { status: "REVOKED" })).status).toBe(403);
  });

  it("demo owners cannot invite staff", async () => {
    const res = await post(owner, `/api/tenants/${aarogyaId}/staff`, { name: "New Person", email: "new.person@example.com" });
    expect(res.status).toBe(403);
  });

  it("hospital disclosure mode cannot be enabled for a retail pharmacy", async () => {
    const res = await put(owner, `/api/tenants/${aarogyaId}/settings`, { publishCycleDays: 7, dueSoonDays: 2, hospitalDisclosureEnabled: true });
    expect(res.status).toBe(400);
  });
});
