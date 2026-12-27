# Competitor and design-reference research

Research for the PharmaSetu V2 marketing redesign. Carried out on 27 December 2026.

## How this was done

- Pages were fetched with an automated text fetcher. The fetcher returns the page text, headings and link
  targets, but not the rendered layout or the images.
- So the notes below describe **content, positioning, pricing and flows**, not the visual design.
- Nothing here was taken from a competitor's code, images or wording. PharmaSetu's copy, layout,
  illustrations and logo are original.
- Where a page could not be opened, that is recorded as a limitation. Nothing was filled in from memory.

## Direct competitors

### pharmacywebsite.in

Pages read: home, `/about` and `/fsda-order`.

| Topic | What the site says |
| --- | --- |
| Company | Approids Technologies (Bareilly). Describes itself as an LLP operating since 2016 and a DPIIT-recognised startup, and names client businesses. |
| Price | ₹1,999 per year, stated as "No GST" added. |
| Product | 4 website templates (Classic, Storefront, Clinic, Neighbourhood); stock import from Marg, Excel or CSV with column matching and a preview; weekly update reminders; QR code and poster. |
| Language | Hindi support. |
| Funnel | WhatsApp calls to action; a free preview before paying; no live demo; payment through Razorpay; "Registration takes about 10 minutes". |
| Disclaimers | Not a government website; not an online pharmacy; the site goes offline when the plan expires. |
| Regulation | Cites an FSDA "order dated 01 October 2026" and a press release dated 24 November 2026. Says no deadline or penalty is stated for retail pharmacies. |

### loopfy.in (DMGW)

| Topic | What the site says |
| --- | --- |
| Segment | Retail pharmacies only. |
| Price | ₹299 per month, ₹1,499 per 6 months or ₹2,499 per year, all plus 18% GST. Free 1-day trial. |
| Product | Excel/CSV import through its own template; Marg is not mentioned. Offers help with WhatsApp setup. |
| Regulation | A rule page says the rules apply from 1 November 2026, and quotes a news report of licence suspensions for hospital pharmacies. Cites circular **FSDA/OC/2026-27/3208**. This was the only site found citing a circular number. |
| Language and trust | Hindi support not stated. No trust signals found. Says it "does not guarantee compliance". |

### billpro.ifninfo.com (IFN Cyber Zone, Maharajganj)

| Topic | What the site says |
| --- | --- |
| Product | A billing software suite with a public pharmacy page as an add-on. The public stock list comes from its own billing inventory and refreshes every 7 days. |
| Price | Plans from ₹10 to ₹5,999 per 12 months, "Taxes as applicable". |
| Funnel | Hindi support; a free 20-minute demo; WhatsApp contact. Screenshots are labelled "real screen, sample data". |

### margcompusoft.com

**Not accessed.** The fetch failed with a TLS certificate error, so this report makes no claims about Marg's
products, integrations or pricing. On the PharmaSetu site, Marg is named only as an example of software
that can export stock to Excel or CSV. There is no claim of an integration or a partnership.

## Official regulatory source

**Not verified.** Two attempts failed:

- The UP information department press-release PDF that other sites link to returned **HTTP 404**.
- `fsda.up.gov.in` **did not resolve** (DNS failure).

Secondary sources that did load are listed below. All are dated early October 2026, and all are linked on
`/regulatory` as news sources, not official documents:

- UNI
- Medical Dialogues
- Aaj Tak (Hindi)

Common points across those reports:

- the drug licence details;
- the pharmacist's name, registration number and photo;
- the licensed premises address;
- a weekly stock list;
- the website shown at the counter, for example with a QR code;
- PTR / PTC prices for hospital pharmacies.

Effective dates of 1 November 2026 were reported but not confirmed.

What the site does with this:

- It labels every requirement **"Reported"**.
- It shows "Official order text: not yet verified by us".
- It publishes no deadlines or penalties.
- `FSDA_OFFICIAL_DOC_URL` can be set once someone has verified the official document; the site then links it.

## Design references

| Reference | Status | Takeaway used |
| --- | --- | --- |
| Razorpay, Stripe | Loaded | Plain-language hero; at most two calls to action (one self-serve, one human). |
| Shopify India | Loaded | Prices in rupees up front; a vertical entry for each segment. |
| Zoho Inventory, Vyapar, Gofrugal | Loaded (Vyapar page was cut off) | Offer the import path from existing software instead of replacing it. Indian SMB tone; Hindi in the CTAs. |
| Practo, Weave, Phorest | Loaded | Healthcare trust without fear-based messaging; a short callback form; a WhatsApp option. |
| Linear | Loaded, thin text extract | Restraint: one accent colour, generous spacing. |
| Webflow, Framer, Raycast, Intercom, swindia, Apollo Pharmacy, 1mg, Mindbody, Lapa, Land-book, Awwwards, Mobbin | **Not studied** | No observations recorded. |

## Gaps PharmaSetu addresses

1. **A real live demo.** Two competitors offer none. PharmaSetu links a working demo pharmacy, a hospital
   price list and, in demo environments, a demo dashboard.
2. **Honest regulatory framing.** Reported points are kept separate from verified ones, with sources and
   with no invented deadlines or penalties.
3. **Hospital pharmacy PTR / PTC.** Only reports mention it; PharmaSetu has a dedicated price-list mode.
4. **Disclosures stay online.** If a plan lapses, PharmaSetu pauses convenience features only. One
   competitor takes the whole site offline.
5. **A preview in the browser.** Visitors can try a design with their store name before talking to anyone,
   and nothing is published.

Competitors' trust signals (customer counts, client logos, startup registrations) were not copied. PharmaSetu
has no verified equivalents yet, so the trust section explains what visitors can check for themselves.
