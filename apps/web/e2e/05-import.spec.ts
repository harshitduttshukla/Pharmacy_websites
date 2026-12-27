import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { login } from "./helpers";

const SAMPLE = resolve(__dirname, "../../../docs/samples/sample-inventory-50.xlsx");

test("5. owner imports the 50-row sample workbook through the wizard", async ({ page }) => {
  await login(page, "owner");
  await page.goto("/dashboard/import-export");
  await page.getByTestId("import-file").setInputFiles(SAMPLE);
  await page.getByTestId("preview-import").click();
  await expect(page.getByTestId("import-summary")).toBeVisible();
  await expect(page.getByTestId("summary-total")).toHaveText("50");
  await expect(page.getByTestId("summary-create")).toHaveText("40");
  await expect(page.getByTestId("summary-update")).toHaveText("10");

  await expect(page.getByTestId("commit-import")).toBeDisabled(); // updates need explicit confirmation
  await page.getByTestId("confirm-updates").check();
  await page.getByTestId("commit-import").click();
  await expect(page.getByTestId("import-result")).toBeVisible();
  await expect(page.getByTestId("result-created")).toHaveText("40");
  await expect(page.getByTestId("result-updated")).toHaveText("10");
});
