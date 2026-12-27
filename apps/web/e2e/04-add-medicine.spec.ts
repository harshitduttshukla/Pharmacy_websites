import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("4. owner adds a medicine and finds it in the inventory table", async ({ page }) => {
  await login(page, "owner");
  await page.goto("/dashboard/medicines");
  await page.getByTestId("add-medicine").click();
  await expect(page.getByTestId("medicine-form")).toBeVisible();
  await page.locator("#brandName").fill("E2E Zinc 20 mg Tablet (fictional)");
  await page.locator("#genericName").fill("Zinc sulphate");
  await page.locator("#sku").fill("E2E-ZINC20");
  await page.locator("#strength").fill("20 mg");
  await page.locator("#packSize").fill("Strip of 10");
  await page.locator("#mrp").fill("28.00");
  await page.locator("#sellingPrice").fill("26.50");
  await page.locator("#stockQuantity").fill("35");
  await page.getByTestId("save-medicine").click();
  await expect(page).toHaveURL(/\/dashboard\/medicines\/[a-z0-9]+$/);

  await page.goto("/dashboard/medicines");
  await page.getByTestId("medicine-search").fill("E2E-ZINC20");
  await expect(page.getByTestId("medicine-row")).toHaveCount(1);
  await expect(page.getByTestId("medicine-row").first()).toContainText("E2E Zinc 20 mg");
});
