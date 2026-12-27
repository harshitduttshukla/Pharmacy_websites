# PharmaSetu V3: commercial experience report

- **Branch:** `feature/pharmasetu-v3-commercial-experience`. Not pushed, not deployed.
- **Related docs:**
  - [v3-design-research.md](v3-design-research.md): what was inspected and what was decided.
  - [v3-asset-requirements.md](v3-asset-requirements.md): image assets and the real photoshoot list.

## 1. What changed

### Marketing site

**Homepage**, rebuilt section by section:

1. **Hero:** "Your pharmacy deserves its own website." / "अब हर मेडिकल स्टोर की अपनी वेबसाइट।"
   - Visual: a photographic shop interior with the real demo website on a phone.
   - A live card shows the demo store's actual last-published date and item count, read from the API.
2. **UP regulatory summary.** It appears in the second screen, every item is marked "Reported", and the disclaimer sits beside it.
3. **Full website showcase:** scrollable full-page captures of the demo store (desktop and phone).
4. **Dashboard tour:** six real dashboard screens with keyboard-accessible tabs.
5. **Story:** shop → dashboard → website → QR standee. It uses the real generated poster on a counter standee and offers a PDF download.
6. **Four designs:** real screenshots, each opening the live design.
7. **Excel section.** It states plainly that PharmaSetu does not connect directly to Marg.
8. **Retail and hospital,** each with its own photo.
9. **Personalised preview band.**
10. **Pricing,** marked "Proposed": Starter ₹999, Business ₹1,999, Hospital ₹2,999 per month, plus setup fees of ₹1,999, ₹2,999 and ₹4,999.
    - Each price can be changed with the `PRICE_*` environment variables.
    - No payment is taken.
11. **Trust, FAQ, final call to action.**

**Mobile:** a refinement pass cut the mobile homepage from about 19,900px to 16,600px. Regulatory items, story steps, designs and features now use 2 columns, and only the phone frame shows in the showcase.

**`/website-designs`:** real desktop and phone screenshots of all four designs, with live links.

**`/create-preview`:** the preview is now the **real theme** rendered in an iframe (`/preview-frame`) with the visitor's store name, city, design and colour.
- It is labelled "Sample preview".
- It uses fictional sample stock and `SAMPLE-…` licence numbers.
- Links and forms inside it are disabled.
- It is noindex and stores nothing.

### Pharmacy websites (`/p/<slug>`)

**Four complete designs.** Each has its own header, hero, catalogue, product page and footer:
- **Classic Pharmacy:** warm cream, framed store photo.
- **Modern Medical:** cards, category rail, icon tiles.
- **Premium Healthcare:** full-bleed photo, serif headings.
- **Hospital Pharmacy:** compact, table-first, price disclosure in the navigation.

**Previewing a design:** `?theme=<design>` previews any design. A banner explains it, and the parameter survives navigation.

**Flagship demo:** Aarogya Medical Store, a fictional store in Varanasi.
- 154 catalogue items.
- Store photos and gallery.
- Pharmacist with an illustrated avatar marked "not a real registered person".
- `DEMO-` licence numbers.

**Catalogue:**
- generated pack illustrations for items without a photo (original artwork, no real packaging);
- search and filters (category, availability, manufacturer, dosage form, prescription, sort);
- cards or table view, and pagination;
- a filter drawer on phones;
- Hospital defaults to the table view.

**Product page:**
- facts only: MRP, availability and published date;
- Rx notice and "confirm availability";
- "no medical advice" note;
- related items and other items in the same category.

No ordering, cart or dosage advice anywhere.

**New About page:** store photo, address, hours, gallery, pharmacist and licences.

**Store photos** are served through the image optimiser, so phones download a small WebP. Owner uploads under `/uploads` are included.

### Owner dashboard (`/dashboard/website`)

- Design picker with thumbnails and a "Live now" badge.
- Colour presets.
- Tagline (English and Hindi).
- Main store photo.
- Hero text and SEO fields.
- Sticky save bar.
- Live desktop and phone preview of the owner's own site, reloaded after saving.
- **Store photos:** up to the gallery limit, with English and Hindi captions saved on blur, and remove.

### Platform admin

- **Leads:** each lead has a "Create pharmacy" action. It opens the new-pharmacy form already filled from the lead: name, city, type, owner, and the design and colour chosen in the preview.
- **Conversion:** creating the pharmacy marks the lead `CONVERTED` and links it to the new pharmacy, in the same transaction. Converting the same lead twice is refused.

### API and data

- `WebsiteSettings` has new fields: `theme`, `tagline`, `taglineHi` and `gallery` (one migration).
- New owner endpoints: `POST/PUT/DELETE /website/gallery`.
  - Images are checked by their real file signature.
  - Tenant membership is enforced, as for every tenant route.
- The public pharmacy response includes `website.theme` and `website.gallery`.
- The public product response includes `sameCategory`: up to 8 other items from the same category that are not out of stock.
- `POST /api/admin/tenants` accepts `theme`, `primaryColor` and `leadId`.

### Fixed along the way

**Rate limiting shared by all visitors.** Public pages are rendered on the web server, and those API calls did not carry the visitor's address. Every visitor therefore shared one API rate-limit bucket (600 a minute), and a busy minute would make every pharmacy site show an error page. This was **already present in the MVP**; V3's homepage made it a little more likely.
- The web server now forwards the visitor's address: the right-most `X-Forwarded-For` value, which the nearest proxy adds.
- The API trusts it only from loopback (`TRUST_PROXY`).
- I checked that two forwarded addresses get separate buckets.

**Accessibility and performance:**
- Contrast fixes (small grey text on the warm Classic and Premium backgrounds).
- A missing heading level on the catalogue.
- The cover photo is now resized for phones.

## 2. URLs to review (dev server, port 3000)

| What | URL |
| --- | --- |
| Marketing homepage | http://localhost:3000/ |
| Four designs | http://localhost:3000/website-designs |
| Personalised preview | http://localhost:3000/create-preview |
| Pricing | http://localhost:3000/pricing |
| Flagship store (Classic) | http://localhost:3000/p/aarogya-medical-store |
| Same store, Modern | http://localhost:3000/p/aarogya-medical-store?theme=modern |
| Same store, Premium | http://localhost:3000/p/aarogya-medical-store?theme=premium |
| Catalogue | http://localhost:3000/p/aarogya-medical-store/medicines |
| About page | http://localhost:3000/p/aarogya-medical-store/about |
| Hospital design and price disclosure | http://localhost:3000/p/citycare-hospital-pharmacy/price-list |
| Owner dashboard, website settings | http://localhost:3000/dashboard/website (owner@aarogya.example / DemoOwner@2026!) |
| Admin leads | http://localhost:3000/admin/leads (admin@pharmasetu.example / DemoAdmin@2026!) |

Demo accounts exist only in development and demo environments.

## 3. Test results

| Suite | Result |
| --- | --- |
| Shared package (Vitest) | 18 / 18 passed |
| API (Vitest, separate test database) | 67 / 67 passed. 6 are new: design save and validation, store photos (add, caption, remove, fake-image rejection), cross-pharmacy isolation, same-category items, lead conversion |
| End-to-end (Playwright) | 29 / 29 passed. 9 are new; see below |
| Typecheck, API and web | clean |
| Production build | succeeds |

**New end-to-end tests** (`e2e/12-v3-experience.spec.ts`):
- all four designs and the design preview;
- unknown design fallback;
- hospital PTR/PTC table;
- catalogue illustrations, filters, table view and pagination;
- phone filter drawer;
- product page (facts only, no ordering);
- About page;
- owner saves a design, and the public site follows;
- owner uploads a captioned store photo, which appears publicly, then removes it;
- admin opens a lead as a pre-filled pharmacy;
- no horizontal scrolling at 360, 390, 430, 768, 1024 and 1440px in English and Hindi, on 7 pages each.

**How the end-to-end suite was run**
- Playwright's global setup runs `npm run demo:reset`, which wipes the **development** database. That command was not permitted in this session, so it was not run.
- Instead, the whole suite ran against a production build on separate ports (web :3100, API :4500), connected to the **isolated test database** `pharmasetu_test`. That database was freshly seeded with the same guarded call the API tests use.
- Rate limiting was turned off for that test API only, because the width sweep loads 84 pages in a few seconds from one address.

**Effect on development data**
- One earlier run went against the development server without a reset. It left a few demo records in the development data:
  - an e2e medicine (test 4);
  - one test lead (test 12g);
  - stock edits by the staff test;
  - CityCare suspended and reactivated (test 10).
- The `E2E-FICTIONAL-0099` licence was already there from an earlier session's run.
- Running `npm run demo:reset` yourself returns the development demo to a clean state.

## 4. Lighthouse (production build, single runs)

**Method:** Lighthouse 12, mobile preset (simulated slow 4G, 4× CPU) unless marked desktop.

| Page | Perf | A11y | Best pr. | SEO | LCP |
| --- | --- | --- | --- | --- | --- |
| `/` | 91 | 100 | 100 | 100 | 3.5 s |
| `/` (Hindi) | 85 | 100 | 100 | 100 | 4.3 s |
| `/website-designs` | 90 | 100 | 100 | 100 | 3.6 s |
| `/create-preview` | 91 | 100 | 100 | 100 | 3.5 s |
| `/pricing` | 92 | 100 | 100 | 100 | 3.4 s |
| `/p/aarogya-medical-store` (Classic) | 91 | 100 | 100 | 69* | 3.5 s |
| same, Modern | 92 | 100 | 100 | 69* | 3.3 s |
| same, Premium | 89 | 100 | 100 | 69* | 3.7 s |
| `/p/…/medicines` | 93 | 100 | 100 | 69* | 3.1 s |
| `/p/…/about` | 91 | 100 | 100 | 69* | 3.4 s |
| `/p/citycare-hospital-pharmacy` | 92 | 100 | 100 | 69* | 3.3 s |
| `/` desktop | 100 | 100 | 100 | 100 | 0.8 s |
| `/p/aarogya-medical-store` desktop (Classic, Premium) | 99–100 | 100 | 100 | 69* | 0.7 s |

\* The only SEO failure on pharmacy pages is "page is blocked from indexing". Demo pharmacies are `noindex` **on purpose**. Real pharmacies that switch on indexing do not have it.

**Before the image and contrast fixes,** the pharmacy homepages scored 81–84 on mobile performance (LCP 4.6–5.0 s, from the full-size cover photo) and 96–97 on accessibility.

**Hindi pages** stay below 90 on mobile for the reason given in the V2 report: about 100 KB of Devanagari font.

## 5. npm audit

The same 7 advisories as before V3 (1 moderate, 6 high):
- `exceljs` → `unzipper` / `uuid`
- `prisma` → `effect` / `mysql2`

The offered fixes are breaking downgrades or major upgrades. No new dependency was added in V3.

## 6. Images and generated content

- All store photos were **generated with Figma AI** (AI credits were used) and show no people.
- Every place they appear is labelled as an illustrative photo of a fictional store.
- Dashboard and website screenshots are real captures of the running app with fictional demo data.
- The QR standee shows the real PharmaSetu poster for the demo store.
- See [v3-asset-requirements.md](v3-asset-requirements.md) for the photoshoot needed before launch.

**Screenshots:** `docs/screenshots/v3/before/` (24) and `docs/screenshots/v3/after/` (48: desktop, phone, Hindi desktop, dashboard).

## 7. Limitations and open points

1. **Regulation:** the official FSDA order text still could not be obtained (the linked PDF returns 404). Everything stays "Reported".
2. **Pricing** is far above the closest competitor (Loopfy, ₹299/month). Test it with real owners before launch.
3. **No real people** appear in photos. A real photoshoot (pharmacist, customer scanning the QR code) would make the hero warmer.
4. **Shared demo catalogue:** Aarogya's catalogue includes some hospital categories (IV fluids, injectables), because both demo stores share one fictional catalogue.
5. **Poster URL:** in development the poster's URL shows `localhost`. In production it uses `PUBLIC_BASE_URL`.
6. **Lint:** the repository has no ESLint configuration, so lint was not run.
7. **Proxy trust:** if the API runs on a different machine from the web server, set `TRUST_PROXY` to that server's address so per-visitor rate limiting keeps working.
8. **Not pushed or deployed.**
