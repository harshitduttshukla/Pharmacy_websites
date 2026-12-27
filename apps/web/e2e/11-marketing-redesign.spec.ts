import { expect, test } from "@playwright/test";
import { HOSPITAL, RETAIL } from "./helpers";

test.describe("11. marketing redesign", () => {
  test("desktop navigation dropdowns work with the keyboard and every header/footer link resolves", async ({ page, request }) => {
    await page.goto("/");
    const product = page.getByRole("button", { name: "Product" });
    await product.focus();
    await page.keyboard.press("ArrowDown");
    await expect(product).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("link", { name: /Pharmacy website/ }).first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(product).toHaveAttribute("aria-expanded", "false");
    await expect(product).toBeFocused();

    await page.getByRole("button", { name: "Solutions" }).click();
    await page.getByRole("link", { name: /Hospital pharmacies/ }).first().click();
    await expect(page).toHaveURL(/\/solutions\/hospital-pharmacy$/);
    await expect(page.locator("h1")).toContainText(/hospital/i);

    const hrefs = await page.locator("header a[href^='/'], footer a[href^='/'], header [id] a[href^='/']").evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!.split("#")[0]))]);
    // Dropdown panels render only when open, so add their targets explicitly.
    hrefs.push("/features", "/solutions/retail-pharmacy", "/solutions/pharmacy-chains", "/regulatory", "/help", "/faq", "/contact");
    for (const href of [...new Set(hrefs)]) {
      const res = await request.get(href);
      expect(res.status(), href).toBeLessThan(400);
    }
  });

  test("mobile menu opens, navigates and closes; no horizontal overflow at common widths", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByTestId("mobile-sticky-cta")).toBeVisible();
    await page.getByTestId("mobile-menu-button").click();
    const menu = page.getByTestId("mobile-menu");
    await expect(menu).toBeVisible();
    await menu.getByText("Resources").click();
    await menu.getByRole("link", { name: /FAQs/ }).click();
    await expect(page).toHaveURL(/\/faq$/);
    await expect(page.getByTestId("mobile-menu")).toHaveCount(0);
    await expect(page.getByTestId("faq-list").locator("details")).toHaveCount(11);

    for (const width of [360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", "/pricing", "/website-designs", "/create-preview"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  });

  test("language switch shows the Hindi site and back", async ({ page }) => {
    await page.goto("/");
    await page.locator("header").getByRole("button", { name: "हिंदी" }).click();
    await expect(page.getByTestId("hero-title")).toContainText("अब हर मेडिकल स्टोर की अपनी वेबसाइट");
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
    await page.goto("/faq");
    await expect(page.getByTestId("faq-list")).toContainText("क्या मेडिकल स्टोर के लिए वेबसाइट जरूरी है?");
    await page.locator("header").getByRole("button", { name: "English" }).click();
    await expect(page.getByTestId("faq-list")).toContainText("Does a medical store need a website?");
  });

  test("website designs gallery shows four live designs with real screenshots and links to the preview generator", async ({ page }) => {
    await page.goto("/website-designs");
    for (const key of ["classic", "modern", "premium", "hospital"]) {
      await expect(page.getByTestId(`design-card-${key}`)).toContainText("Available now");
      await expect(page.getByTestId(`design-card-${key}`).locator(`img[src*="theme-${key}"]`).first()).toBeVisible();
    }
    await expect(page.getByTestId("design-live-modern")).toHaveAttribute("href", `/p/${RETAIL}?theme=modern`);
    await page.getByTestId("design-select-modern").click();
    await expect(page).toHaveURL(/create-preview\?design=modern&select=1/);
    await expect(page.getByTestId("contact-form")).toBeVisible();
  });

  test("preview generator updates live, switches device and sends a preview request only after the API confirms", async ({ page }) => {
    await page.goto("/create-preview");
    await page.locator("#pv-name").fill("E2E Preview Medical Store");
    await page.locator("#pv-city").fill("Kanpur");
    const preview = page.getByTestId("live-preview");
    await expect(preview).toContainText("E2E Preview Medical Store");
    await expect(page.getByTestId("preview-temporary")).toContainText("Sample preview");
    await page.getByTestId("design-premium").check({ force: true });
    await expect(preview).toContainText("Premium Healthcare");
    // The frame renders the real Premium theme with the visitor's store name, labelled as a demo.
    const frame = page.frameLocator('[data-testid="preview-frame"]');
    await expect(frame.locator('[data-testid="pharmacy-site"]')).toHaveAttribute("data-theme", "premium");
    await expect(frame.locator("header")).toContainText("E2E Preview Medical Store");
    await expect(frame.getByTestId("demo-banner")).toBeVisible();
    await page.getByTestId("device-mobile").click();
    await expect(page.getByTestId("device-mobile")).toHaveAttribute("aria-pressed", "true");
    await page.getByTestId("preview-cta").click();

    const form = page.getByTestId("contact-form");
    await form.locator('input[name="name"]').fill("E2E Owner");
    await form.locator('input[name="phone"]').fill("+91 90000 54321");
    await form.locator('input[name="district"]').fill("Kanpur Nagar");
    await page.getByTestId("lead-consent").check();

    // A failed request must never show the success message.
    await page.route("**/api/public/leads", (route) => route.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ error: { code: "RATE_LIMITED", message: "Too many" } }) }));
    await page.getByTestId("contact-submit").click();
    await expect(form).toContainText(/too many requests/i);
    await expect(page.getByTestId("lead-success")).toHaveCount(0);
    await page.route("**/api/public/leads", (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
    await page.getByTestId("contact-submit").click();
    await expect(form).toContainText(/could not send your request/i);
    await expect(page.getByTestId("lead-success")).toHaveCount(0);

    // Real request: the preview choices travel with the lead.
    await page.unroute("**/api/public/leads");
    const sent = page.waitForRequest((r) => r.url().includes("/api/public/leads") && r.method() === "POST");
    await page.getByTestId("contact-submit").click();
    const body = (await sent).postDataJSON();
    expect(body).toMatchObject({ source: "preview", consent: true, pharmacyName: "E2E Preview Medical Store", details: { theme: "premium", city: "Kanpur" } });
    await expect(page.getByTestId("lead-success")).toBeVisible();
  });

  test("Excel section: sample file downloads and the in-browser import preview flags bad rows", async ({ page, request }) => {
    await page.goto("/#excel");
    expect((await request.get("/samples/sample-inventory-50.xlsx")).status()).toBe(200);
    await expect(page.getByTestId("download-sample-excel")).toHaveAttribute("href", "/samples/sample-inventory-50.xlsx");
    await page.getByTestId("sample-import-run").click();
    const summary = page.getByTestId("sample-import-summary");
    await expect(summary).toContainText("10 rows read");
    await expect(summary).toContainText("8 ready");
    await expect(summary).toContainText("2 need attention");
    await expect(page.getByTestId("sample-import")).toContainText("MRP is not a number");
  });

  test("story section shows the counter QR poster, the sample poster downloads, and the dashboard showcase switches screens", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.getByTestId("story-steps").locator("li")).toHaveCount(4);
    await expect(page.getByTestId("qr-standee")).toBeVisible();
    const poster = await request.get(`/api/public/pharmacies/${RETAIL}/sample-poster.pdf`);
    expect(poster.status()).toBe(200);
    expect((await poster.body()).subarray(0, 4).toString()).toBe("%PDF");
    await expect(page.getByTestId("download-sample-poster")).toHaveAttribute("href", `/api/public/pharmacies/${RETAIL}/sample-poster.pdf`);

    const tabs = page.getByTestId("dashboard-showcase");
    await tabs.getByRole("tab", { name: /Import your Excel file/ }).click();
    await expect(tabs.getByRole("tab", { name: /Import your Excel file/ })).toHaveAttribute("aria-selected", "true");
    await expect(tabs.getByRole("tabpanel").locator("img")).toHaveAttribute("src", /dash-import/);
    await page.keyboard.press("ArrowDown");
    await expect(tabs.getByRole("tab", { name: /Publish the stock list/ })).toHaveAttribute("aria-selected", "true");
  });

  test("WhatsApp buttons stay hidden without a configured business number", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("whatsapp-cta")).toHaveCount(0);
    await page.goto("/contact");
    await expect(page.getByTestId("whatsapp-cta")).toHaveCount(0);
  });

  test("solutions pages and demo links", async ({ page }) => {
    await page.goto("/solutions/retail-pharmacy");
    await expect(page.locator("h1")).toContainText(/medical store/i);
    await page.goto("/solutions/hospital-pharmacy");
    await expect(page.locator("main")).toContainText("PTR");
    await page.goto("/solutions/pharmacy-chains");
    await expect(page.getByTestId("chains-planned")).toContainText(/not available yet/i);

    await page.goto("/demo");
    const list = page.getByTestId("demo-pharmacies");
    await expect(list.locator(`a[href="/p/${RETAIL}"]`)).toBeVisible();
    await expect(list.locator(`a[href="/p/${HOSPITAL}/price-list"]`)).toBeVisible();
    // The platform admin account is never shown publicly.
    await expect(page.locator("body")).not.toContainText("admin@pharmasetu");
    await list.locator(`a[href="/p/${RETAIL}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/p/${RETAIL}$`));
    await expect(page.getByTestId("demo-banner")).toBeVisible();
  });

  test("SEO: canonical, JSON-LD, sitemap lists new pages and no private routes", async ({ page, request }) => {
    await page.goto("/pricing");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pricing$/);
    await page.goto("/");
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(JSON.parse(ld!)["@type"]).toBe("SoftwareApplication");
    expect(ld).not.toContain("aggregateRating");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/website-designs", "/create-preview", "/solutions/hospital-pharmacy", "/faq", "/help"]) expect(sitemap).toContain(p);
    expect(sitemap).not.toMatch(/\/dashboard|\/admin|\/login/);
    expect(sitemap).not.toContain(`/p/${RETAIL}`); // demo tenants are not indexed
  });
});
