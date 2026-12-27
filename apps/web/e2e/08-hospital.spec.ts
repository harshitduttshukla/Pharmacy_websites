import { expect, test } from "@playwright/test";
import { HOSPITAL, RETAIL } from "./helpers";

test("8. hospital pharmacy shows PTR/PTC price disclosure and an overdue freshness warning", async ({ page, request }) => {
  await page.goto(`/p/${HOSPITAL}`);
  await expect(page.getByTestId("freshness-banner")).toHaveAttribute("data-state", "OVERDUE");

  await page.goto(`/p/${HOSPITAL}/price-list`);
  await expect(page.getByTestId("hospital-price-section")).toBeVisible();
  const table = page.getByTestId("hospital-price-table");
  await expect(table).toContainText("PTR");
  await expect(table).toContainText("PTC");
  // The pharmacy's private purchase cost is never part of the public data.
  const prices = await (await request.get(`/api/public/pharmacies/${HOSPITAL}/price-list?pageSize=200`)).json();
  expect(prices.prices.items.length).toBeGreaterThan(0);
  for (const item of prices.prices.items) {
    expect(item).toHaveProperty("ptr");
    expect(item).not.toHaveProperty("purchasePrice");
  }

  // Retail sites never show the hospital price table.
  await page.goto(`/p/${RETAIL}/price-list`);
  await expect(page.getByTestId("hospital-price-table")).toHaveCount(0);
});
