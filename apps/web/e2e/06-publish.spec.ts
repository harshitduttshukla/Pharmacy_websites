import { expect, test } from "@playwright/test";
import { api, login, myTenantId, RETAIL } from "./helpers";

test("6. owner publishes the weekly stock update and the public site changes only then", async ({ page }) => {
  await login(page, "owner");
  const tenantId = await myTenantId(page);
  const found = await api<{ items: { id: string; slug: string }[] }>(page, "GET", `/api/tenants/${tenantId}/medicines?q=AMS-ORS21`);
  const ors = found.body.items[0]!;
  expect((await api(page, "POST", `/api/tenants/${tenantId}/medicines/${ors.id}/stock`, { mode: "SET", quantity: 0 })).status).toBe(200);

  const detail = page.context().request;
  const before = await (await detail.get(`/api/public/pharmacies/${RETAIL}/medicines/${ors.slug}`)).json();
  expect(before.item.availability).not.toBe("OUT_OF_STOCK"); // draft change not public yet

  await page.goto("/dashboard/stock-publications");
  await page.getByRole("tab", { name: "Public preview" }).click();
  await expect(page.getByTestId("public-preview")).toBeVisible();
  await page.getByTestId("open-publish").click();
  await expect(page.getByTestId("confirm-publish")).toBeDisabled();
  await page.getByTestId("publish-ack").check();
  const published = page.waitForResponse((r) => r.url().endsWith("/publications") && r.request().method() === "POST");
  await page.getByTestId("confirm-publish").click();
  expect((await published).status()).toBe(201);
  await expect(page.getByTestId("freshness-badge").first()).toContainText(/updated within/i);

  const after = await (await detail.get(`/api/public/pharmacies/${RETAIL}/medicines/${ors.slug}`)).json();
  expect(after.item.availability).toBe("OUT_OF_STOCK");
  await page.goto(`/p/${RETAIL}/medicines/${ors.slug}`);
  await expect(page.locator("main")).toContainText(/out of stock/i);
});
