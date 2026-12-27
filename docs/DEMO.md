# Demo guide

The demo data is **entirely fictional**. That covers both pharmacies, all people, licence numbers, addresses, phone numbers (`+91 90000 0000x`), manufacturers, stock and prices. Pharmacists use illustrated avatars. Every public demo page shows a "Demo data" banner and is `noindex`; demo pharmacies are excluded from the sitemap.

## Setting up

```bash
npm run db:seed        # first time (also creates plans, roles, licence types, checklist)
npm run demo:reset     # any time: deletes and re-creates only the two demo tenants
```

On a hosted demo server, `DEMO_RESET_INTERVAL_HOURS=24` resets them automatically.

## Accounts (development and demo environments only)

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Platform admin | admin@pharmasetu.example | DemoAdmin@2026! | `/admin` |
| Retail owner | owner@aarogya.example | DemoOwner@2026! | `/dashboard` (Aarogya) |
| Retail staff | staff@aarogya.example | DemoStaff@2026! | `/dashboard` (no publish permission) |
| Hospital owner | owner@citycare.example | DemoHospital@2026! | `/dashboard` (CityCare) |

Demo accounts cannot change their password or invite staff. Keep `ADMIN_DEMO_LOGIN_ENABLED=false` on any publicly reachable server.

## What is seeded

| | Aarogya Medical Store | CityCare Hospital Pharmacy |
| --- | --- | --- |
| Type / plan | Retail · Retail Professional | Hospital pharmacy · Hospital |
| Public URL | `/p/aarogya-medical-store` | `/p/citycare-hospital-pharmacy` |
| Inventory | 73 items (in stock, low, out of stock, expiring and expired batches, Rx items) | 55 items incl. medical devices, all with PTR/PTC |
| Publications | 4 weekly snapshots, latest 3 days ago, so freshness is **current** | 3 snapshots, latest 8 days ago, so freshness is **overdue** |
| Draft changes | A few unpublished stock/price edits, visible in the publish diff | — |
| Disclosures | 3 licences (Form 20/21, fictional numbers), 1 pharmacist with avatar, 1 price-list document | Hospital licence, 1 pharmacist, 1 price-list document |

The total is 128 inventory records across both tenants.

`docs/samples/sample-inventory-50.xlsx` (and `.csv`) is a 50-row import file for Aarogya:

- 10 rows **update** existing SKUs, such as `AMS-PCM500`;
- 40 rows **create** new items: 20 hospital-only items and 20 multi-strip packs.

## Suggested client walkthrough (about 15 minutes)

1. **Marketing site** (`/`). Switch between English and हिंदी at the top.
   - **Homepage.** Walk down the page:
     - the **regulatory notes**: each point is marked "Reported", and the site is not a government service;
     - the **product tour** tabs;
     - the **Excel section**: download the sample, and the in-browser preview flags the 2 bad rows;
     - the real **QR code** and the sample poster download.
   - **Website designs** (`/website-designs`). Only Classic is live; the other three are labelled "Preview".
   - **Create preview** (`/create-preview`). Type a store name and city, change the design and colour, switch to mobile, then send the request.
     - This creates a lead (see step 6) and nothing else.
   - **Pricing.** The prices are labelled "proposed" until `PRICING_APPROVED=true`.
2. **Public retail site** (`/p/aarogya-medical-store`):
   - the availability notice and the "last updated" freshness banner;
   - search for "paracetamol" and open a medicine; open an Rx item to show the prescription notice;
   - the **Licences** and **Pharmacists** pages.
3. **Owner dashboard** (owner@aarogya.example):
   - **Overview.** Live counts, stock chart, Disclosure Readiness, recent activity.
   - **Medicines.** Filter "Out of stock", bulk-select, adjust stock, add a medicine (note the duplicate warning).
   - **Import / export.** Upload the sample XLSX, check the column mapping, preview 40 new and 10 updates, tick the confirmation and commit. Then download an export.
   - **Stock publishing.** Review the change summary and public preview, tick the acknowledgement and publish. Reopen the public site: it now shows the new snapshot.
   - **QR code and poster.** Download the A4 PDF poster.
   - **Website.** Change the brand colour or tagline and watch the live preview.
4. **Staff view** (staff@aarogya.example). Staff can edit stock and prepare an update, but the publish button is disabled and staff management is hidden.
5. **Hospital pharmacy** (`/p/citycare-hospital-pharmacy`). Show the **overdue** warning and the **Price list** page with PTR/PTC. Then sign in as owner@citycare.example and publish to clear the warning.
6. **Platform admin** (admin@pharmasetu.example, local only):
   - pharmacies list and suspend CityCare with a reason; the public site and logins stop working;
   - reactivate it;
   - assign a subscription manually and review leads and the audit log;
   - **Leads**: the preview request from step 1 shows the source, language, design and colour, and the consent time.

Run `npm run demo:reset` afterwards to restore the starting state.
