import { expect, test } from "@playwright/test";
import { login, RETAIL } from "./helpers";

test("9. owner adds a public licence and it appears on the public licences page", async ({ page }) => {
  await login(page, "owner");
  await page.goto("/dashboard/licences");
  await expect(page.getByTestId("licence-card").first()).toBeVisible(); // wait for the list to load
  const before = await page.getByTestId("licence-card").count();
  await page.getByTestId("add-licence").click();
  await page.locator("#l-no").fill("E2E-FICTIONAL-0099");
  await page.locator("#l-holder").fill("Aarogya Medical Store (fictional)");
  await page.locator("#l-auth").fill("Licensing Authority (fictional)");
  await page.locator("#l-valid").fill("2030-03-31");
  await page.locator("#l-addr").fill("Shop 4, Sample Market, Lucknow (fictional)");
  await page.getByTestId("save-licence").click();
  await expect(page.getByTestId("licence-card")).toHaveCount(before + 1);

  await page.goto(`/p/${RETAIL}/licences`);
  await expect(page.locator("main")).toContainText("E2E-FICTIONAL-0099");
});
