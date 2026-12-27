# PharmaSetu design system (V5)

The marketing site (`apps/web/app/(marketing)`) and the public pharmacy websites (`/p/[slug]`) share one visual
language: one typeface, borders instead of shadows, small radii and no decoration. The owner dashboard keeps its own
component library but uses the same radius tokens. Why each pattern was chosen or removed is explained in
[ANTI-AI-SLOP-REPORT.md](ANTI-AI-SLOP-REPORT.md).

## Tokens

The tokens are defined in `apps/web/app/globals.css` under `@theme`.

| Token | Value | Use |
| --- | --- | --- |
| `site-green` / `forest` | `#164A41` | Primary buttons and links on the marketing site. Pharmacy sites use the store's brand colour (`var(--brand)`). |
| `forest-600` | `#0F3A33` | Primary hover |
| `site-ink` | `#202522` | Text |
| `site-muted` | `#626B65` | Secondary text (5.6:1 on white) |
| `site-line` | `#E2E6E2` | Borders and dividers |
| `site-soft` | `#F6F7F4` | Alternating sections, notice strip, table headers |
| `shadow-card`, `shadow-float` | faint | Dropdown menus only. Content is separated by borders. |

## Layout

- **Container:** `.wrap` (also `Container` on the marketing site): max 1264 px, padding 20 px, or 32 px from 1024 px.
- **Sections:** a `border-t border-site-line` with 64–80 px vertical padding, white or `site-soft`.

## Typography

- **One typeface:** DM Sans (`font-site`, applied by the `.site` class) at weights 400, 500 and 600.
- **Rupee sign:** a small latin-ext companion face ("DM Sans Ext") supplies ₹.
- **Hindi:** Noto Sans Devanagari. `:lang(hi)` turns letter-spacing off and raises heading line-height to 1.4.
- **Premium theme only:** Fraunces for headings.

### Type scale

| Element | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| Hero heading | 32 px | 40–44 px | 46–50 px |
| Section heading | 28 px | 34 px | 34 px |
| Body | 15–17 px | 15–17 px | 15–17 px |

## Radius scale

| Element | Radius |
| --- | --- |
| Buttons, inputs | `rounded-md` (6 px) |
| Cards, images, frames | `rounded-lg` (8 px) |
| Pills | none; status is shown as a dot plus text |

## Components

### Marketing (`apps/web/components/marketing/`)

| File | Contents |
| --- | --- |
| `ui.tsx` | `Container`, `H2`, `Lead`, `SectionTitle`, `btn(variant, size)`, `ArrowLink`, `DemoTag`, `BrowserShot`. `Eyebrow` renders nothing. |
| `chrome.tsx` | Header, footer, `WhatsAppButton` (renders nothing without a configured number), `MobileStickyCta` |
| `nav.tsx` | Desktop dropdowns: `aria-expanded`, arrow-key focus, Escape returns focus. The mobile menu locks page scroll and closes on Escape. |
| `home.tsx` | Homepage sections, plus `PageHero`, `Breadcrumbs` and `FaqList`, which inner pages reuse. Exports `SECTION`. |
| `home-v3.tsx` | Hero, full-page website frames, dashboard screens, story, designs, segments, preview |
| `screen-tabs.tsx` | Dashboard screenshots as ARIA tabs |
| `sample-import.tsx` | In-browser import preview of the bundled sample file |
| `lead-form.tsx` | Callback, demo and preview requests. Consent is required, a honeypot field catches bots, and success is shown only after a 2xx response. |
| `seo.tsx` | JSON-LD helpers |

### Pharmacy websites (`apps/web/components/pharmacy/site/`)

The pieces in `themes/classic.tsx` are reused by the other themes:
- `ClassicHeader`, `ClassicFooter`;
- `SectionHead`, `Listing`;
- `DisclosureRows`, which shows the pharmacist, licences and stock list as label–value rows;
- `HoursTable`.

## Motion

None beyond short colour transitions on hover and focus: no entrance, scroll, parallax or counter animations.
`prefers-reduced-motion` turns transitions off.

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

- Screens show the fictional demo pharmacy and say so in a caption.
- Every image is a local screenshot or original artwork. Nothing is hotlinked.
