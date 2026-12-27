import request from "supertest";
import type { Express } from "express";
import { createApp } from "../app.js";
import { prisma } from "../lib/prisma.js";
import { DEMO_ACCOUNTS, seedDemo } from "../seed/demo.js";

let app: Express | null = null;
export function getApp() {
  app ??= createApp();
  return app;
}

export async function resetDemo() {
  await seedDemo(prisma, { reset: true });
}

export interface Session {
  agent: ReturnType<typeof request.agent>;
  csrf: string;
  tenantId: string | null;
  userId: string;
}

/** Signs in and returns a cookie-keeping agent plus the CSRF token for state-changing calls. */
export async function login(email: string, password: string): Promise<Session> {
  const agent = request.agent(getApp());
  const res = await agent.post("/api/auth/login").send({ email, password });
  if (res.status !== 200) throw new Error(`Login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  const cookies = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
  const csrf = cookies.find((c) => c.startsWith("ps_csrf="))?.split(";")[0]?.split("=")[1] ?? "";
  return { agent, csrf, tenantId: res.body.memberships[0]?.tenantId ?? null, userId: res.body.user.id };
}

export const as = {
  owner: () => login(DEMO_ACCOUNTS.owner.email, DEMO_ACCOUNTS.owner.password),
  staff: () => login(DEMO_ACCOUNTS.staff.email, DEMO_ACCOUNTS.staff.password),
  hospital: () => login(DEMO_ACCOUNTS.hospital.email, DEMO_ACCOUNTS.hospital.password),
  admin: () => login(DEMO_ACCOUNTS.admin.email, DEMO_ACCOUNTS.admin.password),
};

export function post(s: Session, path: string, body?: unknown) {
  return s.agent.post(path).set("x-csrf-token", s.csrf).send(body as object);
}
export function put(s: Session, path: string, body?: unknown) {
  return s.agent.put(path).set("x-csrf-token", s.csrf).send(body as object);
}
export function del(s: Session, path: string) {
  return s.agent.delete(path).set("x-csrf-token", s.csrf);
}

export { prisma };
