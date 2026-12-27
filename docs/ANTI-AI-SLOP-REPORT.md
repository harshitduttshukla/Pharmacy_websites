# PharmaSetu V5: anti-AI-slop redesign report

Branch: `feature/anti-ai-slop-design-refinement`, created from V3 commit `99acc04`. Nothing has been pushed or deployed.

The aim of V5 was for the public pharmacy websites, and then the marketing site, to look as if a person designed them. That means less decoration, one typeface, real photos and screenshots, and plain functional layouts. The backend, database schema, pricing configuration, billing rules and dashboard workflows were not changed.

Screenshots of every page are in two folders, each with 32 images (desktop and mobile per page):
- before: `docs/screenshots/v5/before/`, taken from the dev server before any change;
- after: `docs/screenshots/v5/after/`, taken from the isolated test stack with freshly seeded data.

---

## 1. Benchmark: PAJASA Apartments

I opened https://www.pajasaapartments.com/ in headless Chromium at 1440 px and 390 px, captured it section by section, and read the computed CSS of its main elements. I used it only to calibrate quality. I copied no branding, copy, photography or assets.

### What was measured

| Aspect | PAJASA |
| --- | --- |
| Typeface | Plus Jakarta Sans everywhere (Poppins in the footer). Body 16 px, colour `#3F3F3F`; the most common text size is 14 px/400. |
| Headings | h1 60 px / weight 800 / tracking −1.2 px; h2 36 px / 800; h3 20 px / 800 |
| Colour | One accent, orange `#F59A16`, used for buttons and highlights. Backgrounds alternate `#FFFFFF` and `#FAFAF8`. |
| Layout | Container 1280 px. Sections are separated by a 1 px `#E8E8E8` top border with 64–80 px padding. |
| Header | Fixed, white, 69 px (71 px on mobile), bottom border. Uppercase text navigation, a phone number and one "Enquire now" button. On mobile: call and menu icons. |
| Hero | Full-bleed photo, 600 px tall, with a dark scrim on the left for text contrast. White h1. A working search panel (radius 16 px) on the right. |
| Listings | Photo-first city cards (284 × 224) with a short title and one line of text. |
| Radii | 16 / 12 / 8 / 6 px |
| Footer | Dark navy with dense link lists |

### What we took

- The page is led by photography: a real-looking store photo, with no illustrations or 3D mock-ups.
- One typeface, one accent colour, used sparingly.
- A 1200–1280 px container. Sections separated by borders and alternating white or near-white backgrounds, not by cards and shadows.
- A functional search box in the hero.
- Listings that lead with a label: name first, then one or two facts.
- A compact header: identity, text links and one call action.

### Where we deliberately differ

PAJASA has some of the patterns that the V5 brief rules out, so we did not follow it on these:
- **Heavy headings.** Its weight-800 headings with negative tracking became weights 400/500/600 with tracking of −0.01 em or less.
- **Stats and social proof.** Its stats strip ("5,000+ guests", "4.8/5"), trusted-by logo wall and testimonial have no equivalent. We have no such numbers, and inventing them is not allowed.
- **Pills and icons.** Its rounded-full chips, emoji city chips and amenity icon grid are not used.
- **Radii.** Its 12–16 px radii became 4–8 px.
- **Uppercase navigation.** Navigation is in sentence case: it reads better in Hindi and needs no letter-spacing.

---

## 2. Skills and tools

**Design skills used**
- `design:design-critique` was used for the refinement passes in section 8.
- `design:accessibility-review` was used for the audit in section 7.

**Not used**
- No "anti-slop" or "frontend-design" skill is installed in this environment, so none was used.
- The other design skills that are available (`design:design-system`, `design:ux-copy`) were not formally run. Their concerns are covered in sections 4 and 5.

**Tools and packages**
- **Packages:** no new npm dependencies were added. axe-core is not installed, so the accessibility checks ran as a small in-browser script (see section 7).
- **Fonts:** the DM Sans files were copied from the official Fontsource package (`npm pack --ignore-scripts`, SIL Open Font License; the licence text is in `apps/web/app/fonts/DM-SANS-OFL.txt`).
- **Lighthouse:** `lighthouse@12`, the same version used for V3.

---

## 3. Typography

I rendered the same headline, paragraph, price and Hindi line in DM Sans, Inter, Manrope and Plus Jakarta Sans:
- Inter reads as the default SaaS face.
- Manrope is geometric and cold at body size.
- Plus Jakarta Sans is PAJASA's own choice and was used by the V3 marketing site.

**Choice: DM Sans** for all public pages, with Noto Sans Devanagari for Hindi.
- It is warm and readable, and it looks like neither the old site nor the benchmark.

**Implementation**
- **Rupee sign.** The Latin subset has no ₹, so a small latin-ext companion face ("DM Sans Ext", restricted to ₹ and a few symbols by `unicode-range`) supplies it without loading the whole extended file.
- **Scale**

  | Element | Phone | Tablet | Desktop |
  | --- | --- | --- | --- |
  | Hero heading | 32 px | 40 px | 46 px |
  | Marketing hero | 32 px | 44 px | 50 px |
  | Section headings | 28 px | – | 34 px |
  | Page titles | 28 px | – | 34 px |
  | Body text | 15–17 px | – | 15–17 px |

  Weights are 400, 500 and 600. Weight 700 and above is no longer used on the public pages.
- **Hindi.** Letter-spacing is reset to 0 and line-height raised to 1.4 on Hindi headings, so Devanagari conjuncts are not broken.
- **Premium theme.** It keeps its Fraunces serif for headings, because that is what makes the design distinct. Its body text, navigation and buttons now use DM Sans in sentence case.
- **Plus Jakarta Sans** is no longer used by any page and is no longer preloaded.

---

## 4. Tokens

The tokens are defined in `apps/web/app/globals.css`.

| Token | Value | Use |
| --- | --- | --- |
| `site-green` (also `forest`) | `#164A41` | Primary buttons and links on the marketing site. Pharmacy sites use each store's own brand colour. |
| `site-ink` | `#202522` | Text |
| `site-muted` | `#626B65` | Secondary text (5.6:1 on white) |
| `site-line` | `#E2E6E2` | Borders and dividers |
| `site-soft` | `#F6F7F4` | Alternating sections, notice strip, table headers |
| `.wrap` | max 1264 px, 20 / 32 px padding | The one container on public pages |
| Radii | 4–8 px | `--radius-lg` is now 8 px, `--radius-xl` 10 px |
| Shadows | `shadow-card` 1 px; `shadow-float` faint | Borders separate content; shadows remain only on dropdown menus |

---

## 5. Patterns removed

### Pharmacy websites (Classic first, then Hospital, Modern and Premium)

**Header and notices**
- Three stacked banners above the header (demo notice, freshness strip, dark utility bar) became one compact notice strip. It keeps the demo notice, the stock-freshness state with the last-published time, and the language switch. It turns amber when the stock list is overdue.
- The header search box was removed, because search lives in the hero. The header is now name, city, today's hours, text navigation and one call button.

**Hero**
- Removed the "Welcome" pill, the floating "Latest stock update" card over the photo, and the four-box KPI strip (licence number, pharmacist, available medicines, next update) under the hero.
- The hero is now text and search on the left, with the store photo running to the edge of the page. It is stacked on phones.

**Sections**
- Underline accents below headings were removed.
- The photo category tiles became a plain two- or four-column text list with item counts.
- Product cards
  - **Removed:** pastel "In stock" and "Rx" pills.
  - **Now:** a coloured dot with "In stock" text. "Prescription required" is plain text.
  - **On phones:** a one-line row.
- The licence and pharmacist cards with monospace numbers and badges became label–value rows: "Pharmacist in charge", "Drug licences" and "Stock list". These rows keep the stock-list timestamp and next update date visible.
- The store photos moved from a bento mosaic to a plain grid with captions below.
- The FAQ moved from bordered cards with plus icons to a divided list with a chevron.

**Theme-specific**
- **Hospital** reuses the Classic header and footer. Its price table is a plain table.
- **Modern**
  - Removed the blurred sticky header and pill navigation.
  - Removed the scrolling category-chip row and the pastel icon category tiles.
  - Removed the floating stats on the hero.
- **Premium:**
  - Removed the uppercase letter-spaced labels and the stats row.
  - Removed the icon eyebrows on the pharmacist and licence sections.

**Inner pages**
- About, licences, pharmacists, contact, price list, catalogue and product detail now share one container and one page heading.
- The catalogue sidebar is no longer a card.
- The product detail page lists facts as label–value rows with no icons.

### Marketing site

**Removed site-wide**
- Glow, gradients and textures
  - Radial-gradient glows and the blurred colour blobs.
  - The grid-texture backgrounds.
- Animation
  - The scroll-reveal animation, including its script.
  - The looping dashed-line animation and the tab entrance animation.
- Small decoration
  - The uppercase eyebrow labels on every section.
  - The hero pill.
  - The "Reported" and "Popular" pills.
  - The numbered circles.
  - The check-icon bullet lists.
- Containers and shape
  - The lime-green glowing buttons.
  - The large-radius (24–32 px) dark CTA boxes.
  - Rounded-full buttons.
  - The blurred translucent header.
- Unused code: six legacy sections and four files (about 860 lines net): the old dark hero collage, product tour, QR counter scene, before/after, designs teaser and segments grid.

**Hero:** the photo plus phone plus floating publication card collage became the headline and one real screenshot of the demo store, linked to it. Under it is a plain line with the real latest-publication figures from the API. On phones the screenshot is the phone version.

**Sections**
- **Regulatory:** the numbered cards became a two-column list of reported requirements.
- **Excel, How it works and Trust:** became plain numbered lists or columns separated by borders.
- **Pricing teaser:** a single bordered table. The pricing configuration is unchanged.
- **Preview band and final CTA:** now ordinary sections. The final CTA is a solid green band.

**Inner pages**
- The dark gradient page headers became a soft grey band with breadcrumbs.
- The highlighted pricing plan is now a white card with a green border instead of a dark card.
- Dark help and regulatory boxes became light bordered boxes.

**Header, footer and fonts**
- Header and footer use plain text links and a text language switch ("English / हिंदी").
- The marketing site now uses DM Sans and the same tokens as the pharmacy sites.

### Dashboard (consistency only)

No workflows changed.
- The design-picker thumbnails and descriptions were updated to show the V5 designs.
- The radius tokens became slightly smaller.

---

## 6. Photography and screenshots

**Storefront signage**
- In the existing fictional AI-generated storefront photo (`storefront-varanasi.webp`), the green signboard was blank.
- I lettered it "AAROGYA MEDICAL STORE / आरोग्य मेडिकल स्टोर", rendered in the browser and composited with `sharp` to match the board's angle and light.
- The original blank version is kept as `storefront-blank.webp`. The marketing preview generator uses the blank one, because it shows arbitrary store names.
- **Disclosure.** All store, counter and hospital photos remain AI-generated illustrations of fictional stores. Every page that shows them says so, for example "Photos of this fictional demo store are AI-generated illustrations". No photo is presented as a real store.
- **Pharmacist portraits** remain illustrated avatars, labelled as such.

**Marketing screenshots**
- All marketing screenshots (`public/marketing/screens/v3/*`) and the dashboard design thumbnails (`public/images/pharmasetu/themes/*`) were recaptured from the running V5 app on the freshly seeded test stack.
- They are real screenshots of the fictional demo data, not mock-ups.
- No import was committed and no publication was confirmed while capturing.

All images use `next/image`.

---

## 7. Accessibility review

The review followed the `design:accessibility-review` checklist (WCAG 2.1 AA).
- **Pages:** Aarogya in all four designs, CityCare, the catalogue, the marketing home and pricing.
- **Settings:** 1440 px and 390 px, in English and Hindi.
- **Method:** a script computed the contrast of every text node (colours normalised through canvas, so `lab()` and `oklab()` values are handled), and checked target sizes, image alt text, accessible names and the first 14 Tab stops.

| Check | Result |
| --- | --- |
| Text contrast | No failures on light pages. The script flagged one case on Premium: white header text over the hero photo. That is a false positive: the text sits on a dark photo scrim the script cannot see. |
| Visible focus | Every focusable element shows a ring. Fixed: the Premium hero search input had none. |
| Skip link | Added to all pharmacy websites ("Skip to content" / "मुख्य सामग्री पर जाएं"). The marketing site already had one. |
| Target size | Inline action links ("All medicines", "View all", footer phone, hospital table links) were 20–23 px tall. They are now at least 24 px. Filter checkboxes are 16 px but sit inside clickable labels. |
| Images | All images have `alt`; decorative images have empty `alt`. |
| Names and roles | No unnamed links or buttons. The language switch is a labelled group with `aria-pressed`. Dashboard screen tabs keep `role="tab"` and arrow-key navigation. |
| Headings | One h1 per page; h2 and h3 in order. |
| Keyboard | Header, dropdowns (arrow keys and Escape), mobile menu, FAQ `<details>`, filter drawer (Escape) and the full-page scroll frames (focusable regions) all work from the keyboard. This is also covered by e2e spec 11. |
| Motion | No entrance, scroll, parallax or counter animations remain. Only short colour transitions on hover and focus, and those are disabled under `prefers-reduced-motion`. |

Lighthouse accessibility is 100 on all 14 pages measured. Screen-reader testing with VoiceOver or NVDA was not done.

---

## 8. Visual refinement passes

**Pass 1** (design critique, with PAJASA side by side at 1440 px):
- The Aarogya headline broke into three uneven lines ("Your neighbourhood / pharmacy / near the ghats"). Now 46 px with `text-pretty`.
- Arrow links in the two-column design grid wrapped with a detached arrow. The arrow is now inline.
- The marketing preview and pricing sections were both grey and adjacent. The section backgrounds now alternate.
- The design descriptions still mentioned the removed "framed photo" and "bright cards". Updated in English, Hindi and the dashboard.

**Pass 2** (before and after, desktop and phone):
- On phones, the marketing hero showed a shrunken desktop screenshot that could not be read. Phones now see the phone screenshot.
- The accessibility fixes listed in section 7.

**Earlier passes during the build** included:
- CityCare's name was cut off in the header at 1440 px.
- The notice strip overlapped at 360 px, because the container's CSS was overriding the padding utilities.
- A one-word orphan in the headline.
- An over-tall photo on tablets.
- Long category and product lists on phones.

**Widths checked:** 360, 390, 430, 768, 1024, 1280 and 1440 px, in English and Hindi, plus 1920 px for the Aarogya home.

---

## 9. Test results

All results are from the isolated test stack: a production build on ports 3100/4500 with a freshly seeded `pharmasetu_test` database. The development database was not reset.

| Check | Result |
| --- | --- |
| TypeScript (`tsc --noEmit`, web) | Clean |
| Unit tests | Shared 18/18, API 67/67 |
| Production build | Succeeds |
| Playwright e2e | 29/29 passed. Covers marketing, the public retail and hospital sites, auth and tenant isolation, add medicine, import, publish, staff permissions, licences, admin, the V3 experience, and no horizontal scroll at the required widths in English and Hindi. No spec needed changing. |
| After screenshots | 32 pages; no console errors, no horizontal overflow |
| Lint | Not run: the project has no ESLint configuration. This was already the case before V5. |
| `npm audit --omit=dev` | 7 advisories (1 moderate, 6 high), the same 7 as before V5. No dependencies were added. |

### Lighthouse (mobile unless noted; Performance / Accessibility / Best practices / SEO)

| Page | V3 | V5 |
| --- | --- | --- |
| Marketing home | 91 / 100 / 100 / 100 (LCP 3.5 s) | 89 / 100 / 100 / 100 (LCP 3.7 s) |
| Marketing home, Hindi | 85 / 100 / 100 / 100 | 85 / 100 / 100 / 100 |
| Pricing | 92 / 100 / 100 / 100 | 93 / 100 / 100 / 100 |
| Aarogya home (Classic) | 91 / 100 / 100 / 69 | 92 / 100 / 100 / 69 |
| CityCare home | 92 / 100 / 100 / 69 | 93 / 100 / 100 / 69 |
| Catalogue | 93 / 100 / 100 / 69 | 92 / 100 / 100 / 69 |
| Premium | 89 / 100 / 100 / 69 | 88 / 100 / 100 / 69 |
| Marketing home, desktop | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Aarogya home, desktop | 100 / 100 / 100 / 69 | 100 / 100 / 100 / 69 |

Performance is unchanged within run-to-run noise. SEO 69 on pharmacy pages is intended: demo stores are `noindex`.

---

## 10. Limitations and open points

**Data and environment**
- **Development data.** `npm run demo:reset` was not run against the development database, because the session's auto-mode safety check refused it. So the dev server (port 3000) still shows leftovers from earlier test runs:
  - an `E2E-FICTIONAL-0099` licence and a test medicine on Aarogya;
  - CityCare's stock list marked as current;
  - a test lead.

  The "before" screenshots were taken on that data. The "after" screenshots and all marketing screenshots come from the clean test database. Running `npm run demo:reset` locally will clean the dev data.
- **No real photography.** All store photos are AI-generated illustrations of fictional stores, clearly labelled. Real store photos uploaded by pharmacies will replace them in production.

**Design decisions kept**
- **The Premium design keeps two things on purpose:**
  - the Fraunces serif headings;
  - a dark gradient scrim over the hero photo, which keeps white text readable on the photo. It is the only gradient left on the public pages.
- **The Modern design** still uses its own heading sizes. Its headline wraps into three lines at some widths.
- **The marketing home is still long.** It has 13 sections. Each one serves a test-covered or regulatory purpose; trimming the content is a product decision, not a design one.

**Accessibility**
- No screen-reader session (VoiceOver or NVDA) was carried out. The accessibility checks were automated plus keyboard testing.
- The 24 px target size is a WCAG 2.2 criterion; WCAG 2.1 AA has no target-size requirement. The 44 × 44 px target in the review skill's checklist comes from WCAG 2.5.5, which is level AAA. Most buttons are 40–44 px; the mobile icon buttons are 40 px.

**Claims.** No certification, approval or compliance claim was added. All regulatory text still says what was reported and what is unconfirmed.
