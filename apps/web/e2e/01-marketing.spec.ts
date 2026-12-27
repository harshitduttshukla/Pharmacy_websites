import { expect, test } from "@playwright/test";

test("1. visitor browses the marketing site, pricing and regulatory notes, and requests a callback", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toContainText("Your pharmacy deserves its own website.");
  await expect(page.getByTestId("hero-primary")).toHaveAttribute("href", "/create-preview");
  await expect(page.getByTestId("hero-secondary")).toHaveAttribute("href", "/p/aarogya-medical-store");

  await page.goto("/pricing");
  await expect(page.getByTestId("plan-price-retail-starter")).toHaveText("₹999");
  await expect(page.getByTestId("plan-price-retail-pro")).toHaveText("₹1,999");
  await expect(page.getByTestId("plan-price-hospital")).toHaveText("₹2,999");
  for (const fee of ["₹1,999", "₹2,999", "₹4,999"]) await expect(page.getByTestId("pricing-plans")).toContainText(`${fee} one-time setup fee`);
  await expect(page.getByTestId("pricing-preview-notice")).toContainText(/proposed/i);
  // Until the business approves prices they are labelled as preview pricing.
  await expect(page.getByTestId("pricing-preview-notice")).toBeVisible();
  await expect(page.getByTestId("pricing-compare")).toBeVisible();

  await page.goto("/regulatory");
  await expect(page.getByTestId("regulatory-disclaimer")).toContainText(/not run, approved or certified/i);
  await expect(page.getByTestId("official-source")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/government[- ]certified|guaranteed compliance|FSDA approved/i);

  await page.goto("/contact");
  const form = page.getByTestId("contact-form");
  await form.locator('input[name="name"]').fill("E2E Test Visitor");
  await form.locator('input[name="phone"]').fill("+91 90000 12345");
  // Consent is required: without it the form must not submit.
  await page.getByTestId("contact-submit").click();
  await expect(form).toContainText(/confirm that we may contact you/i);
  await expect(page.getByTestId("lead-success")).toHaveCount(0);
  await page.getByTestId("lead-consent").check();
  await page.getByTestId("contact-submit").click();
  await expect(page.getByTestId("lead-success")).toContainText(/received your request/i);
});
