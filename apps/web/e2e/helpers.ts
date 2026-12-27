import { expect, type Page } from "@playwright/test";

export const ACCOUNTS = {
  admin: { email: "admin@pharmasetu.example", password: "DemoAdmin@2026!" },
  owner: { email: "owner@aarogya.example", password: "DemoOwner@2026!" },
  staff: { email: "staff@aarogya.example", password: "DemoStaff@2026!" },
  hospital: { email: "owner@citycare.example", password: "DemoHospital@2026!" },
} as const;

export const RETAIL = "aarogya-medical-store";
export const HOSPITAL = "citycare-hospital-pharmacy";

export async function login(page: Page, who: keyof typeof ACCOUNTS) {
  const { email, password } = ACCOUNTS[who];
  await page.goto("/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(who === "admin" ? /\/admin/ : /\/dashboard/);
}

/** Calls the API from inside the signed-in browser context (cookies + CSRF header), as the UI does. */
export async function api<T = unknown>(page: Page, method: string, path: string, body?: unknown): Promise<{ status: number; body: T }> {
  const csrf = (await page.context().cookies()).find((c) => c.name === "ps_csrf")?.value ?? "";
  const res = await page.request.fetch(path, { method, headers: { "x-csrf-token": csrf, "content-type": "application/json" }, data: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status(), body: (await res.json().catch(() => null)) as T };
}

export async function myTenantId(page: Page): Promise<string> {
  const me = await api<{ memberships: { tenantId: string }[] }>(page, "GET", "/api/auth/me");
  return me.body.memberships[0]!.tenantId;
}
