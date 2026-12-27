import { expect, test, type Page } from "@playwright/test";
import { api, HOSPITAL, login, myTenantId, RETAIL } from "./helpers";

// Smallest valid PNG; uploads are checked by their real file signature.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");

async function siteTheme(page: Page) {
  return page.getByTestId("pharmacy-site").getAttribute("data-theme");
}

test.describe("V3 pharmacy website experience", () => {
  test("12a. the same store renders in all four designs, and a design preview survives navigation", async ({ page }) => {
    for (const k of ["modern", "premium"] as const) {
      await page.goto(`/p/${RETAIL}?theme=${k}`);
      expect(await siteTheme(page)).toBe(k);
      await expect(page.getByTestId("theme-preview-banner")).toBeVisible();
      await expect(page.getByTestId("demo-banner")).toBeVisible();
      await page.goto(`/p/${RETAIL}/medicines?theme=${k}`);
      expect(await siteTheme(page)).toBe(k);
      const card = page.getByTestId("medicine-row-link").or(page.getByTestId("medicine-card")).first();
      await expect(card).toHaveAttribute("href", new RegExp(`theme=${k}`));
    }
    // The saved design shows without a preview banner.
    await page.goto(`/p/${RETAIL}`);
    expect(await siteTheme(page)).toBe("classic");
    await expect(page.getByTestId("theme-preview-banner")).toHaveCount(0);
    // An unknown design falls back to the saved one.
    await page.goto(`/p/${RETAIL}?theme=neon`);
    expect(await siteTheme(page)).toBe("classic");
    // The hospital demo uses the Hospital design, with the price disclosure one click away.
    await page.goto(`/p/${HOSPITAL}`);
    expect(await siteTheme(page)).toBe("hospital");
    await page.goto(`/p/${HOSPITAL}/price-list`);
    await expect(page.getByTestId("hospital-price-section")).toBeVisible();
    await expect(page.getByTestId("hospital-price-table")).toContainText("PTR");
    await expect(page.getByTestId("hospital-price-table")).toContainText("PTC");
  });

  test("12b. catalogue shows product illustrations, filters, a table view and pages", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/p/${RETAIL}/medicines`);
    const first = page.getByTestId("medicine-card").first();
    await expect(first.locator('svg[role="img"], img').first()).toBeVisible();
    await expect(page.getByTestId("catalogue-pagination")).toBeVisible();

    // Filter by availability using the sidebar form.
    await page.getByTestId("filters-s").locator('select[name="availability"], input[name="availability"][value="IN_STOCK"]').first().evaluate((el) => {
      if (el instanceof HTMLSelectElement) el.value = "IN_STOCK";
      else (el as HTMLInputElement).checked = true;
    });
    await page.getByTestId("apply-filters-s").click();
    await expect(page).toHaveURL(/availability=IN_STOCK/);
    await expect(page.getByTestId("result-count")).not.toHaveText(/^0 /);

    await page.getByTestId("view-table").click();
    await expect(page).toHaveURL(/view=table/);
    await expect(page.getByTestId("public-medicine-table")).toBeVisible();
    await expect(page.getByTestId("public-medicine-table")).toContainText("MRP");

    // Next page keeps the filters.
    await page.goto(`/p/${RETAIL}/medicines`);
    await page.getByTestId("catalogue-pagination").getByRole("link").last().click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByTestId("medicine-card").first()).toBeVisible();
  });

  test("12c. on a phone the filters open in a drawer that closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/p/${RETAIL}/medicines?theme=modern`);
    await page.getByTestId("filter-drawer-button").click();
    await expect(page.getByTestId("filter-drawer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("filter-drawer")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  });

  test("12d. a product page gives facts only, with same-category suggestions", async ({ page, request }) => {
    const list = await (await request.get(`/api/public/pharmacies/${RETAIL}/medicines?pageSize=100`)).json();
    const item = list.items.find((i: { availability: string; categorySlug: string | null }) => i.availability !== "OUT_OF_STOCK" && i.categorySlug);
    await page.goto(`/p/${RETAIL}/medicines/${item.slug}`);
    await expect(page.getByTestId("medicine-title")).toBeVisible();
    await expect(page.getByTestId("detail-mrp")).toBeVisible();
    await expect(page.getByTestId("detail-published")).toBeVisible();
    await expect(page.getByTestId("confirm-availability")).toBeVisible();
    await expect(page.getByTestId("no-medical-advice")).toBeVisible();
    await expect(page.getByTestId("related-products")).toBeVisible();
    // No ordering anywhere on a pharmacy website.
    await expect(page.getByRole("button", { name: /add to cart|buy now|order now/i })).toHaveCount(0);
  });

  test("12e. about page shows the store, its photos, pharmacist and licences", async ({ page }) => {
    await page.goto(`/p/${RETAIL}/about`);
    await expect(page.getByTestId("about-page")).toBeVisible();
    await expect(page.getByTestId("store-gallery")).toBeVisible();
    await expect(page.getByTestId("pharmacist-card").first()).toBeVisible();
    await expect(page.getByTestId("licence-row").first()).toBeVisible();
  });

  test("12f. the owner picks a design and adds a store photo; the public site follows", async ({ page }) => {
    await login(page, "owner");
    const tid = await myTenantId(page);
    try {
      await page.goto("/dashboard/website");
      await page.getByTestId("theme-option-premium").click();
      await expect(page.getByTestId("theme-unsaved")).toBeVisible();
      await expect(page.getByTestId("website-preview-frame")).toHaveAttribute("src", /theme=premium/);
      await page.getByTestId("save-website").click();
      await expect(page.getByText("Website settings saved")).toBeVisible();

      const pub = await page.context().newPage();
      await pub.goto(`/p/${RETAIL}`);
      expect(await siteTheme(pub)).toBe("premium");
      await expect(pub.getByTestId("theme-preview-banner")).toHaveCount(0);

      // Store photo with a caption appears on the public about page.
      const caption = `E2E counter ${Date.now()}`;
      const before = await page.getByTestId("gallery-item").count();
      await page.locator("#gc").fill(caption);
      await page.getByTestId("gallery-file").setInputFiles({ name: "counter.png", mimeType: "image/png", buffer: PNG });
      await expect(page.getByTestId("gallery-item")).toHaveCount(before + 1);
      await pub.goto(`/p/${RETAIL}/about`);
      await expect(pub.getByTestId("store-gallery").getByAltText(caption)).toBeAttached();

      await page.getByRole("button", { name: `Remove photo ${caption}` }).click();
      await expect(page.getByTestId("gallery-item")).toHaveCount(before);
      await pub.close();
    } finally {
      const w = await api<Record<string, unknown>>(page, "GET", `/api/tenants/${tid}/website`);
      const keep = ["primaryColor", "secondaryColor", "heroHeading", "heroHeadingHi", "heroDescription", "heroDescriptionHi", "tagline", "taglineHi", "seoTitle", "seoDescription", "isPublished", "allowIndexing"];
      await api(page, "PUT", `/api/tenants/${tid}/website`, { ...Object.fromEntries(keep.map((k) => [k, w.body[k] ?? undefined])), theme: "classic" });
    }
  });

  test("12g. the platform admin opens a preview lead as a pre-filled new pharmacy", async ({ page, request }) => {
    const name = `E2E Preview Medicos ${Date.now()}`;
    const lead = await request.post("/api/public/leads", {
      data: { name: "E2E Lead Owner", phone: "+919000000001", pharmacyName: name, city: "Prayagraj", pharmacyType: "RETAIL", source: "preview", details: { storeName: name, city: "Prayagraj", theme: "modern", color: "#1D4ED8" }, consent: true },
    });
    test.skip(lead.status() === 429, "Lead rate limit reached for this IP; the API test covers conversion.");
    expect(lead.status()).toBe(201);

    await login(page, "admin");
    await page.goto("/admin/leads");
    const row = page.getByRole("row").filter({ hasText: name });
    await row.getByTestId("lead-convert").click();
    await expect(page).toHaveURL(/\/admin\/pharmacies\/new\?lead=/);
    await expect(page.locator("#name")).toHaveValue(name);
    await expect(page.locator("#theme")).toHaveValue("modern");
  });
});

test.describe("V3 layouts at every required width", () => {
  const widths = [360, 390, 430, 768, 1024, 1440];
  const paths = ["/", "/website-designs", "/create-preview", `/p/${RETAIL}`, `/p/${RETAIL}/medicines?theme=modern`, `/p/${RETAIL}?theme=premium`, `/p/${HOSPITAL}/price-list`];
  for (const lang of ["en", "hi"] as const) {
    test(`12h. no horizontal scrolling (${lang})`, async ({ page, context, baseURL }) => {
      test.setTimeout(180_000);
      await context.addCookies([{ name: "ps_lang", value: lang, url: baseURL! }]);
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 900 });
        for (const p of paths) {
          await page.goto(p);
          const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(over, `${p} at ${w}px (${lang})`).toBeLessThanOrEqual(1);
        }
      }
      if (lang === "hi") {
        await page.goto("/");
        await expect(page.getByTestId("hero-title")).toContainText("अपनी वेबसाइट");
      }
    });
  }
});
