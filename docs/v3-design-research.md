# PharmaSetu V3: design research

Research notes behind the V3 commercial redesign. They build on the earlier [competitor-research.md](competitor-research.md), which covers the competitors' features and pricing in more detail.

## Method

- Each reference homepage was opened in a real Chromium browser (Playwright, 1440×900, December 2026) and photographed twice: the first screen and one scroll down. I then reviewed the screenshots side by side.
- The aim was to learn **principles**: layout rhythm, how products are shown, and how trust is built. No layout, copy, image, logo or illustration from these sites was copied into PharmaSetu.
- If a site blocked automated access, it is listed below and nothing was filled in from memory.

## Sites inspected

| Group | Opened | Blocked or unusable |
| --- | --- | --- |
| Direct competitors | pharmacywebsite.in, loopfy.in, margcompusoft.com | — |
| Indian online pharmacies | apollopharmacy.in, 1mg.com, netmeds.com, medplus (pharmacy store site) | truemeds.in (403 Access Denied), practo.com (bot challenge page) |
| International pharmacy | boots.com | pharmacy2u.co.uk (maintenance page) |
| Small-business SaaS | squareup.com, shopify.com/pos, phorest.com, getweave.com, gofrugal.com, vyaparapp.in, razorpay.com | lightspeedhq.com (Cloudflare challenge) |
| Inspiration galleries | framer.com, landbook.com, lapa.ninja | awwwards.com (403) |

## Regulatory source

- pharmacywebsite.in links an "Official press release (Hindi, PDF)" on information.up.gov.in.
- That URL returned **HTTP 404** in December 2026, the same as during V2.
- Loopfy says its own rule summary is "our summary of public reports, not the signed circular".
- **Result:** PharmaSetu still does not present any requirement as confirmed.
  - Every regulatory item stays labelled "Reported".
  - The page says "Official order text: not yet verified by us".
  - The disclaimer that PharmaSetu is not approved by FSDA stays next to the list.

## What the references do well

1. **The product appears in the first screen.**
   - Shopify POS and Square open on a real device or a real place of business, not an abstract illustration.
   - Phorest pairs a person at a counter with the software on a screen.
   - Pharmacy owners need to see "my shop, my website" immediately.
2. **Photography of real-looking places builds trust better than icons.**
   - The Square and Shopify heroes are photographic.
   - The two direct competitors use flat illustrations and mockups. Their pages are clear but look generic.
3. **Designs are shown as real screens.**
   - pharmacywebsite.in offers "four designs" but shows them as small coloured wireframes.
   - Loopfy shows one phone mockup.
   - Neither shows a whole, scrollable website.
4. **Price is visible and simple.** Loopfy shows its price in the hero ("Then from ₹299* a month, plus 18% GST"), with three plans and a free one-day trial.
5. **Offering "we do it for you" helps.** Loopfy's "Too busy? We set it up for you" WhatsApp setup band targets busy owners directly.
6. **The large Indian pharmacies are dense, promotional and orders-first.**
   - Apollo, 1mg, Netmeds and MedPlus are dominated by banners, discounts, delivery prompts and app download panels.
   - PharmaSetu must **not** look like this. It is a disclosure and information site for a single store, with no ordering.
   - Category tiles and product cards with clear pack photos are still a useful pattern for a catalogue.
7. **Billing software sites lead with breadth.** Marg leads with a celebrity, user counts and review badges. Vyapar uses "trusted by" counts and rating chips. PharmaSetu has no such numbers and will not invent them.

## Decisions taken for V3

| Observation | V3 decision |
| --- | --- |
| Competitors show the product as a small mockup | Hero shows a photographic shop interior with the **real** demo website on a phone. A live card shows the demo store's actual last-published date and item count, from the API. |
| Designs are shown as wireframes | Four complete themes in the app (Classic, Modern, Premium, Hospital), each with its own header, hero, catalogue and footer. The homepage and /website-designs show real screenshots, and every card opens the live design. |
| No one shows a whole site | "A complete website your customers can actually use" section, with scrollable full-page desktop and phone captures of the demo store. |
| Dashboard rarely shown | A tabbed dashboard tour with six real screens from the demo owner account. |
| "QR code" is abstract | Story section: store → dashboard → website → QR standee, using the **real** PharmaSetu poster composited onto a counter standee, plus a poster download. |
| Personalised preview is a strong hook | The preview generator renders the real theme in an iframe with the visitor's name, city, design and colour. It is labelled "Sample preview" and stores nothing. |
| Excel/Marg claims elsewhere | Copy says PharmaSetu imports the Excel/CSV file a billing program exports; "does not connect directly to Marg" is stated. |
| Promotional pharmacy sites | No discounts, cart, delivery or ordering anywhere. The product page shows the Rx notice and "no medical advice". |
| Fake social proof elsewhere | No logos, ratings, user counts or testimonials. The trust section lists things the visitor can check for themselves. |

## Pricing risk

- The proposed prices are Starter ₹999, Business ₹1,999 and Hospital ₹2,999 per month, plus one-time setup fees of ₹1,999, ₹2,999 and ₹4,999.
- These are well above Loopfy's ₹299 a month (₹2,499 a year), which was publicly listed when checked.
- The higher price can only be defended by what is visibly different: four complete designs, store photos and a gallery, the dashboard, a hospital price disclosure, and help with setup.
- Prices on the site are marked "Proposed pricing, final prices to be confirmed".
- Prices can be changed without a code edit using the `PRICE_*` environment variables (see `apps/web/lib/marketing/pricing.ts`).
- **Recommendation:** validate with 5–10 real store owners before launch, and consider a lower entry plan or a waived setup fee for early stores.

## Limitations

- These are homepage screenshots only. Logged-in areas, competitor dashboards and the "sample" sites behind sign-up were not reviewed.
- Four sites could not be opened (see the table).
- The official FSDA order text could not be obtained.
