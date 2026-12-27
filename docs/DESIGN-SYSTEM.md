# PharmaSetu marketing design system

The marketing site (`apps/web/app/(marketing)`) uses one visual language. The owner dashboard and the public
pharmacy sites share the same colour tokens.

## Tokens

The tokens are defined in `apps/web/app/globals.css` under `@theme`.

| Token | Value | Use |
| --- | --- | --- |
| `forest` | `#075E45` | Primary actions, links, icons |
| `forest-600` | `#0A6E51` | Primary hover |
| `deep` / `deep-900` | `#102C25` / `#0A1F19` | Dark sections, footer |
| `lime` | `#C9F36B` | Accent on dark backgrounds only (CTAs, highlights) |
| `lime-soft` | `#E9FBC4` | Soft accent backgrounds |
| `ivory` | `#F5F7F2` | Alternating light sections, cards |
| `ink` | `#15251E` | Body text |
| `sage` | `#5D6C64` | Secondary text. Contrast is at least 4.5:1 on white and on ivory. |
| `line` | `#DDE5DE` | Borders and dividers |
| `shadow-card`, `shadow-float` | — | Resting cards; floating screenshots and phones |

### Typography

- **Headings:** Plus Jakarta Sans (`font-display`), with letter-spacing of −0.02em.
- **Body:** Inter.
- **Hindi:** Noto Sans Devanagari, at weights 400, 600 and 700.
- In Hindi, `:lang(hi)` turns letter-spacing off because it breaks conjuncts, and raises line-height.

### Radius scale

| Element | Radius |
| --- | --- |
| Buttons | `rounded-full` |
| Cards | `rounded-2xl` / `rounded-3xl` |
| Phone frames | `2.2rem` |

## Components

These live in `apps/web/components/marketing/`.

| File | Contents |
| --- | --- |
| `ui.tsx` | `Container`, `Eyebrow`, `H2`, `Lead`, `SectionTitle`, `btn(variant, size)` (`primary`, `lime`, `outline`, `outline-dark`, `ghost`), `ArrowLink`, `DemoTag`, `BrowserShot`, `PhoneShot` |
| `chrome.tsx` | Sticky header, footer, `WhatsAppButton` (renders nothing without a configured number), `MobileStickyCta` |
| `nav.tsx` | Desktop dropdowns: `aria-expanded`, arrow-key focus, Escape returns focus to the trigger. The mobile menu is portalled to `<body>`, locks page scroll and closes on Escape or navigation. |
| `home.tsx` | Homepage sections, plus `PageHero`, `Breadcrumbs` and `FaqList`, which inner pages reuse |
| `pharmacy-preview.tsx` + `scaled-frame.tsx` | Live miniature pharmacy websites for the 4 designs, drawn at a fixed design width and scaled to fit. Used by the gallery, the homepage teaser and `/create-preview`. |
| `product-tour.tsx` | ARIA tabs with arrow, Home and End key support. Every panel uses a real screenshot. |
| `sample-import.tsx` | In-browser import preview of the bundled sample CSV, using the shared column-matching and parsing code |
| `lead-form.tsx` | Callback, demo and preview requests. Consent is required, a honeypot field catches bots, and success is shown only after a 2xx response. |
| `seo.tsx` | JSON-LD helpers: `SoftwareApplication` (no ratings), `BreadcrumbList`, `FAQPage` |

## Motion

- `data-reveal` elements fade and rise in once they are visible.
- Content stays visible unless JavaScript runs.
- A `MutationObserver` picks up content added later, so nothing stays hidden after client navigation.
- `prefers-reduced-motion` turns off all reveal, tour and flow animations.

## Content rules

These rules apply to every string in `lib/marketing/*.ts`.

**Never claim:**

- testimonials, customer counts, partner logos, ratings or invented statistics;
- government approval, certification or guaranteed legal compliance;
- that regulatory points are verified law;
- a fixed setup time, revenue gains or integrations that do not exist;
- a direct Marg integration. Marg is named only as an export source.

**Always label:**

- **Reported**: regulatory points;
- **Design preview**: designs that are not live;
- **Planned**: features that are not built;
- **Preview pricing**: prices until they are approved.

**Data and assets:**

- Screens show the fictional demo pharmacy, with a "Fictional demo data" tag.
- Every image is a local screenshot or original artwork. Nothing is hotlinked.
