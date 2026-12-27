# PharmaSetu V2 marketing redesign: report

Branch: `feature/premium-marketing-redesign` (from `main` at 55f4e99). Not deployed.

The redesign covers the public marketing site only. Authentication, roles, tenant isolation, inventory
publishing, the pharmacy public sites and existing API contracts are unchanged. One additive database
migration adds fields to marketing leads. Demo accounts and demo data are untouched.

Related documents:

- [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md): tokens, type, components, motion and copy rules.
- [competitor-research.md](competitor-research.md): what was and was not accessed.
- Screenshots: [screenshots/before](screenshots/before) (20) and [screenshots/after](screenshots/after) (42).

---

## 1. What changed

### Pages

| Route | Status | Notes |
| --- | --- | --- |
| `/` | Rebuilt | Hero with real product screenshots, regulatory notes, product tour, designs, Excel import, QR, how it works, before/after, segments, pricing, trust, FAQ, final CTA |
| `/features` | Rebuilt | |
| `/how-it-works` | Rebuilt | 4 steps, no promised setup time |
| `/website-designs` | New | 4 designs, desktop/mobile views; only **Classic** is live, the other three are labelled "Preview" |
| `/create-preview` | New | Live preview builder, then a lead form. Creates no tenant and no indexed page |
| `/pricing` | Rebuilt | Proposed prices from one config file, labelled as proposed while `PRICING_APPROVED=false` |
| `/solutions/retail-pharmacy` | New | |
| `/solutions/hospital-pharmacy` | New | |
| `/solutions/pharmacy-chains` | New | Separates "available now" from "planned" (no dates) |
| `/regulatory` | Rebuilt | Every point marked "Reported"; no deadlines or penalties; disclaimer |
| `/help`, `/faq`, `/disclaimer` | New | 7 guides; 11 FAQs (EN/HI) |
| `/contact`, `/demo` | Rebuilt | Callback / demo tabs; demo logins only when `NEXT_PUBLIC_SHOW_DEMO_LOGINS=true`; the admin account is never listed |
| `/privacy`, `/terms` | Restyled | Privacy now describes the new lead fields |
| Open Graph image | New | Generated with `next/og` |

All pages are available in Hindi and English (`ps_lang` cookie).

### Backend (additive only)

- `LeadRequest` gains `district`, `preferredLanguage`, `source`, `consentAt` and `details` (JSON).
  - Migration: `20261227103945_lead_marketing_fields`.
- The shared `leadSchema` gains:
  - a source (`contact | callback | demo | preview`);
  - preview details (store name, city, design, hex colour);
  - a required consent checkbox;
  - an empty honeypot field.
- New route `GET /api/pharmacies/:slug/sample-poster.pdf` serves **demo tenants only** and returns 404 for every other tenant.
- `/admin/leads` shows the new fields.

### Changed files

<details>
<summary>81 files changed against main, plus new font and test files (click to expand)</summary>

**API**

- apps/api/prisma/schema.prisma
- apps/api/prisma/migrations/20261227103945_lead_marketing_fields/migration.sql
- apps/api/src/routes/public.routes.ts
- apps/api/src/test/public.test.ts

**Shared**

- packages/shared/src/schemas.ts
- packages/shared/src/shared.test.ts

**Web: pages**

- app/(marketing)/: layout, page, features, how-it-works, website-designs, create-preview, pricing, solutions/{retail-pharmacy,hospital-pharmacy,pharmacy-chains}, regulatory, help, faq, disclaimer, contact, demo, privacy, terms, opengraph-image.tsx
- app/admin/leads/page.tsx
- app/admin/page.tsx and app/dashboard/page.tsx: chart colour → brand green only
- app/p/[slug]/page.tsx, medicines/page.tsx, price-list/page.tsx: mobile layout fixes only
- app/sitemap.ts, app/layout.tsx, app/globals.css, app/fonts/

**Web: components**

- components/marketing/:
  - new: chrome, nav, home, ui, lead-form, legal, pharmacy-preview, preview-builder, product-tour, reveal, sample-import, scaled-frame, seo, solution;
  - edited: logo;
  - deleted: sections, site-chrome, mobile-nav, contact/contact-form.
- components/pharmacy/lang-switch.tsx: contrast and Devanagari label.

**Web: lib**

- lib/marketing/: config, content, designs, pages-content, pricing, qr, regulatory.
- lib/fonts.ts.
- Deleted: lib/marketing-content.ts.

**Web: public**

- public/marketing/screens/*.png: screenshots of the fictional demo pharmacy.
- public/samples/: sample-inventory-50.xlsx/.csv and billing-export-sample.csv.
- public/fonts/: Noto Sans Devanagari 400/700 and the OFL licence.
- public/icon.svg.

**Web: tests and config**

- e2e/01-marketing.spec.ts (rewritten).
- e2e/11-marketing-redesign.spec.ts (new).
- next.config.ts, package.json.

**Repo**

- README.md, .env.example, package-lock.json.
- docs/DESIGN-SYSTEM.md, docs/competitor-research.md, docs/REDESIGN-REPORT.md, docs/screenshots/after/.

</details>

New dependencies:

- `qrcode`: builds the real QR code on the homepage.
- `@fontsource-variable/plus-jakarta-sans`: display font.

---

## 2. Test results

All tests below were run on 27 December 2026, after the final code change.

| Check | Result |
| --- | --- |
| TypeScript: `tsc --noEmit` for web and API | Pass |
| Shared unit tests (Vitest) | 18 / 18 pass |
| API tests (Vitest, 7 files) | 61 / 61 pass |
| Playwright end-to-end (`npm run test:e2e`) | 20 / 20 pass (10 existing flows + 10 new) |
| Production build (`next build`) | Succeeds |
| Screenshot run, all pages EN + HI, desktop + mobile | No console errors, no horizontal overflow |

New end-to-end coverage (`e2e/11-marketing-redesign.spec.ts`):

- **Navigation:** keyboard dropdowns; every header and footer link resolves.
- **Mobile:** the menu opens, navigates and closes; no overflow at 360, 390, 430, 768, 1024 and 1440 px.
- **Language:** switching to Hindi and back works.
- **Website designs:** previews are labelled honestly.
- **Preview generator:**
  - the API's 429 and 500 responses are shown as errors, not as success;
  - a real submission shows success only after a 2xx response.
- **Excel sample:** the sample file downloads and bad rows are flagged.
- **QR, poster and product tour:** the QR is real, the sample poster PDF downloads, and the tour switches tabs.
- **WhatsApp:** hidden when no number is configured.
- **Solutions:** pages and demo links work.
- **SEO:** canonical URLs and JSON-LD are present; the sitemap lists the new pages and no private routes.

The end-to-end suite submits 2 real leads per run. The lead endpoint allows 10 per hour per IP, so running it
more than about 5 times in an hour hits the limit unless `RATE_LIMIT_DISABLED=true` is set for the test API.

`npm audit` reports the same 7 advisories listed in the README (exceljs → unzipper/uuid, prisma → effect/mysql2).
None comes from this redesign, and none has a non-breaking fix.

---

## 3. Performance (Lighthouse)

**Method:**

- Lighthouse 12 with headless Chrome.
- Production build (`next build && next start`) on localhost.
- Default mobile preset (simulated slow 4G, 4× CPU) and the desktop preset.
- Single runs; expect ±2–3 points between runs.
- Real-world numbers depend on hosting and the visitor's network. Run these tests again after deployment.

### Mobile

| Page | Perf | A11y | Best pr. | SEO | FCP | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` (English) | 90 | 100 | 100 | 100 | 1.1 s | 3.6 s | 0 |
| `/pricing` | 93 | 100 | 100 | 100 | 0.9 s | 3.2 s | 0 |
| `/website-designs` | 92 | 100 | 100 | 100 | 1.1 s | 3.4 s | 0 |
| `/create-preview` | 92 | 100 | 100 | 100 | 0.9 s | 3.4 s | 0 |
| `/features` | 92 | 100 | 100 | 100 | 0.9 s | 3.4 s | 0 |
| `/solutions/hospital-pharmacy` | 93 | 100 | 100 | 100 | 0.9 s | 3.2 s | 0 |
| `/` (Hindi) | 85 | 100 | 100 | 100 | 1.1 s | 4.4 s | 0 |
| `/pricing` (Hindi) | 89 | 100 | 100 | 100 | 0.9 s | 3.8 s | 0 |
| `/website-designs` (Hindi) | 88 | 100 | 100 | 100 | 1.1 s | 4.0 s | 0 |

### Desktop

`/`, `/pricing`, `/website-designs`, `/create-preview` and `/` in Hindi each score 100 in all four
categories (LCP 0.7–0.8 s).

### What was done for speed

- CSS is inlined, which removes the render-blocking stylesheet.
- The Latin fonts are self-hosted through `next/font/local`, preloaded and given metric-matched fallbacks.
- English pages never download the Devanagari font: the few Hindi labels on them use the system font.
- Hindi pages preload two Devanagari weights (400 and 700) from fixed, long-cached URLs. This was one more weight before the change.

### Why Hindi mobile is below 90

Hindi pages need about 100 KB of Devanagari font that English pages do not load. Under Lighthouse's simulated
slow 4G that adds about 0.8 s to LCP. `font-display: optional` was also measured and did not help.

The remaining option is to subset the font to the exact glyphs used. That was not done, because pharmacy-entered
Hindi text could then show missing characters.

---

## 4. Known limitations

- **Only the Classic design is live.**
  - Modern, Premium and Hospital are labelled "Preview" on `/website-designs` and `/create-preview`.
  - A lead can choose them, but a pharmacy site can only be published with Classic today.
- **The regulatory source is not verified.**
  - The official FSDA order could not be accessed: the PDF returned 404 and the FSDA domain did not resolve.
  - The site cites three news reports and marks every point "Reported".
  - Set `FSDA_OFFICIAL_DOC_URL` only after someone has read the official document.
- **Competitor research has gaps.** margcompusoft.com failed with a TLS error and is not described. Marg is named only as an example source of an Excel export.
- **No city or district landing pages.** They were left out on purpose: without real local content they would be thin doorway pages.
- **The OG image uses the default `next/og` font,** not Plus Jakarta Sans.
- **The owner dashboard is still in English.** The marketing and public pharmacy sites are bilingual; the FAQ says so.
- **No founder section or WhatsApp button yet.** Both stay hidden until real details are configured (see below).
- **Pricing has no payments, discounts or offers.** Existing subscription entitlements and billing records were not changed.

---

## 5. Business information needed before launch

Set these in the environment (see the "Marketing site" block in `.env.example`).

| Setting | What it controls | Current |
| --- | --- | --- |
| `BUSINESS_LEGAL_NAME`, `BUSINESS_ADDRESS` | Footer (legal name also in the copyright line); address on the contact page | Empty: not shown (copyright uses "PharmaSetu") |
| `BUSINESS_EMAIL`, `BUSINESS_PHONE` | Contact page and footer | Empty: not shown |
| `BUSINESS_WHATSAPP_NUMBER` | WhatsApp buttons (header, mobile bar, contact) | Empty: buttons hidden |
| `BUSINESS_SUPPORT_HOURS`, `BUSINESS_SUPPORT_HOURS_HI` | Support hours on the contact page and footer | Empty: not shown |
| `FOUNDER_NAME`, `FOUNDER_ROLE`, `FOUNDER_BIO`, `FOUNDER_BIO_HI`, `FOUNDER_PHOTO_URL` | Founder section on the homepage | Empty: section hidden |
| `PRICING_APPROVED` | Removes the "proposed pricing" label and adds offers to the JSON-LD | `false` |
| `FSDA_OFFICIAL_DOC_URL`, `FSDA_OFFICIAL_DOC_TITLE` | Link to the official order on `/regulatory` | Empty: "not yet verified" |
| `NEXT_PUBLIC_SITE_URL` / `PUBLIC_BASE_URL` | Canonical URLs, sitemap, QR target | Must be the real domain in production |

The site currently makes these promises. Please confirm the business can keep each one, or change the copy in
`lib/marketing/content.ts` and `lib/marketing/pages-content.ts`:

1. "We guide you through the first import", with help by phone for the first import.
2. "Support by phone, WhatsApp or email in Hindi or English during business hours."
3. "We will contact you on the number you shared", after every lead.
4. The proposed prices: ₹1,499, ₹2,499 and ₹5,999 per year, GST extra. They live in `lib/marketing/pricing.ts`.

Before production, also:

- run the migration (`npx prisma migrate deploy`);
- keep demo seeding and demo logins disabled;
- run Lighthouse again on the real host.
