import { expect, test } from "@playwright/test";

test("1. visitor browses the marketing site, pricing and regulatory notes, and sends a demo request", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toBeVisible();

  await page.goto("/pricing");
  await expect(page.getByTestId("pricing-plans")).toBeVisible();
  await expect(page.getByTestId("pricing-plans")).toContainText("₹");

  await page.goto("/regulatory");
  await expect(page.getByTestId("regulatory-disclaimer")).toContainText(/not/i);
  await expect(page.locator("body")).not.toContainText(/government[- ]certified|guaranteed compliance/i);

  await page.goto("/contact");
  const form = page.getByTestId("contact-form");
  await form.locator('input[name="name"]').fill("E2E Test Visitor");
  await form.locator('input[name="phone"]').fill("+91 90000 12345");
  await page.getByTestId("contact-submit").click();
  await expect(page.getByText(/thank you|received|we will contact/i).first()).toBeVisible();
});
