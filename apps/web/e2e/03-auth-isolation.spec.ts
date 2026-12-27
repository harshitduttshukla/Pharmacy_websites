import { expect, test } from "@playwright/test";
import { api, login, myTenantId } from "./helpers";

test("3. dashboard is protected, login works, figures are real and other tenants are invisible", async ({ page, browser }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);

  await page.locator("#email").fill("owner@aarogya.example");
  await page.locator("#password").fill("wrong-password-1");
  await page.locator('button[type="submit"]').click();
  await expect(page.getByRole("alert").first()).toBeVisible();
  await expect(page).toHaveURL(/\/login/);

  await login(page, "owner");
  const tenantId = await myTenantId(page);
  const dash = await api<{ counts: { totalMedicines: number } }>(page, "GET", `/api/tenants/${tenantId}/dashboard`);
  await expect(page.getByTestId("stat-total")).toContainText(String(dash.body.counts.totalMedicines));

  // IDOR: the CityCare tenant id is not reachable by the Aarogya owner.
  const hospitalCtx = await browser.newContext();
  const hospitalPage = await hospitalCtx.newPage();
  await login(hospitalPage, "hospital");
  const hospitalTenantId = await myTenantId(hospitalPage);
  await hospitalCtx.close();
  expect(hospitalTenantId).not.toBe(tenantId);
  const other = await api(page, "GET", `/api/tenants/${hospitalTenantId}/medicines`);
  expect(other.status).toBe(404);
  // Admin area is closed to pharmacy users.
  expect((await api(page, "GET", "/api/admin/stats")).status).toBe(403);
});
