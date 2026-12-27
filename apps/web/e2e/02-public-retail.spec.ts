import { expect, test } from "@playwright/test";
import { RETAIL } from "./helpers";

test("2. visitor views a retail pharmacy site, searches medicines and sees the required notices", async ({ page, request }) => {
  await page.goto(`/p/${RETAIL}`);
  await expect(page.getByTestId("demo-banner")).toBeVisible();
  await expect(page.getByTestId("availability-notice")).toBeVisible();
  await expect(page.getByTestId("freshness-banner")).toHaveAttribute("data-state", "CURRENT");
  await expect(page.getByTestId("last-published")).toBeVisible();
  // Demo tenants are noindex.
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  await page.goto(`/p/${RETAIL}/medicines`);
  await page.getByTestId("public-search").fill("paracetamol");
  await page.getByTestId("public-search").press("Enter");
  await expect(page).toHaveURL(/q=paracetamol/);
  await expect(page.getByTestId("result-count")).not.toHaveText(/^0 /);
  await page.getByTestId("medicine-card").first().click();
  await expect(page.getByTestId("medicine-title")).toContainText(/paracetamol/i);

  // A prescription item shows the Rx notice.
  const list = await (await request.get(`/api/public/pharmacies/${RETAIL}/medicines?pageSize=100`)).json();
  const rx = list.items.find((i: { prescriptionRequired: boolean }) => i.prescriptionRequired);
  expect(rx).toBeTruthy();
  expect(rx).not.toHaveProperty("purchasePrice");
  await page.goto(`/p/${RETAIL}/medicines/${rx.slug}`);
  await expect(page.getByTestId("rx-notice")).toBeVisible();
});
