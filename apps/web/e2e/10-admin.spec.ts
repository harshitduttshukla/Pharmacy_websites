import { expect, test } from "@playwright/test";
import { HOSPITAL, login } from "./helpers";

test("10. platform admin suspends and reactivates a pharmacy", async ({ page, request }) => {
  await login(page, "admin");
  await page.goto("/admin/pharmacies");
  await expect(page.getByTestId("admin-tenants")).toBeVisible();
  await page.getByRole("link", { name: "CityCare Hospital Pharmacy" }).click();
  await expect(page).toHaveURL(/\/admin\/pharmacies\/[a-z0-9]+$/);

  await page.getByTestId("suspend-tenant").click();
  await page.locator("#reason").fill("E2E suspension test");
  await page.getByTestId("confirm-suspend").click();
  await expect(page.getByTestId("activate-tenant")).toBeVisible();

  expect((await request.get(`/api/public/pharmacies/${HOSPITAL}`)).status()).toBe(404);
  const blocked = await request.post("/api/auth/login", { data: { email: "owner@citycare.example", password: "DemoHospital@2026!" } });
  expect(blocked.status()).toBe(403);

  await page.getByTestId("activate-tenant").click();
  await page.getByRole("dialog").getByRole("button", { name: "Reactivate" }).click();
  await expect(page.getByTestId("suspend-tenant")).toBeVisible();
  expect((await request.get(`/api/public/pharmacies/${HOSPITAL}`)).status()).toBe(200);
});
