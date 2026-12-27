import { expect, test } from "@playwright/test";
import { api, login, myTenantId } from "./helpers";

test("7. staff without publish permission can edit stock but cannot publish or manage staff", async ({ page }) => {
  await login(page, "staff");
  await expect(page.getByRole("link", { name: "Staff", exact: true })).toHaveCount(0);

  await page.goto("/dashboard/stock-publications");
  await expect(page.getByTestId("open-publish")).toBeDisabled();
  const tenantId = await myTenantId(page);
  expect((await api(page, "POST", `/api/tenants/${tenantId}/publications`, { confirm: true })).status).toBe(403);

  await page.goto("/dashboard/staff");
  await expect(page.getByText("No permission")).toBeVisible();

  await page.goto("/dashboard/medicines");
  await expect(page.getByTestId("medicine-table")).toBeVisible();
  await expect(page.getByTestId("medicine-row").first()).toBeVisible();
});
