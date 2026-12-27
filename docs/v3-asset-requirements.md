# PharmaSetu V3: image assets and photoshoot list

## What ships today

- All photos in `apps/web/public/images/pharmasetu/` were **generated with Figma AI** for this project. They show **no people**. Test generations that included people came out looking illustrated, so they were not used.
- Every place a photo is shown is labelled "Illustrative photo of a fictional store", or the page carries the demo banner.
- No stock photo, competitor image or product packshot from a medicine database is used.

| File | Size | Used for |
| --- | --- | --- |
| `store-interior.webp` | 1536×1024 | Homepage hero (counter and shelves), demo store gallery, sample preview |
| `storefront-varanasi.webp` | 1536×1024 | Story step 1, retail segment, demo store cover photo |
| `shelves-closeup.webp` | 1536×1024 | Demo store gallery, sample preview |
| `modern-pharmacy-interior.webp` | 1536×1024 | Sample preview gallery |
| `hospital-pharmacy.webp` | 1536×1024 | Hospital segment, CityCare demo cover |
| `counter-standee-blank.webp` | 960×1280 | Blank counter standee, kept as the source for re-compositing the poster |
| `counter-standee-poster.webp` | 960×1280 | The standee with the **real** PharmaSetu QR poster for the demo store composited in |
| `category-{tablets,syrups,first-aid,personal-care,devices}.webp` | 900×900 | Category tiles and generic pack-shot backgrounds |
| `themes/{classic,modern,premium,hospital}.webp` | 960×600 | Theme thumbnails in the owner dashboard |

Screens in `apps/web/public/marketing/screens/` and `…/screens/v3/` are real captures of the running app with the fictional demo data.

## Product images in the catalogue

- Medicines without an uploaded photo get an **original generated pack illustration** (`PackShot`): a box, bottle, tube or strip, drawn in code with the brand name, strength and the store's colour.
- No real brand packaging is reproduced.
- Store owners can upload their own photo for any item from the dashboard.

## Before real launch: photoshoot list

**Rules for the shoot**
- Real people only, with signed model releases.
- Shoot in a real partner pharmacy, with its written permission.
- Do not show licence numbers, prescriptions, patient faces or screens with real patient data.
- Blur or replace any real brand packaging that dominates a frame.

| # | Shot | Why | Orientation |
| --- | --- | --- | --- |
| 1 | Pharmacist behind the counter, smiling, shelves behind | Replace the people-free hero; human warmth | 3:2 landscape and 4:5 portrait |
| 2 | Customer scanning the counter QR standee with a phone (hand and phone in focus) | Story step 4; shows the QR use | 4:5 |
| 3 | Owner updating stock on a phone or laptop at the counter (screen shows the PharmaSetu dashboard) | Dashboard section, "update in minutes" | 3:2 |
| 4 | Shop front in daylight with signboard (sign text can be replaced in post) | Retail segment, story step 1 | 3:2 |
| 5 | Hospital pharmacy window with staff (no patients) | Hospital segment | 3:2 |
| 6 | Close-ups: shelves, strips in drawers, fridge for cold-chain items | Galleries and backgrounds | 1:1 and 3:2 |
| 7 | Hands holding the printed A4 poster or standee | Poster download section | 4:5 |
| 8 | Two or three different stores (small town, city, hospital) | Avoid one look for every design | 3:2 |

**Delivery format**
- At least 3000px on the long edge, sRGB colour.
- Unedited plus a lightly graded set, with no heavy filters.
- After the shoot, convert each photo to WebP at 1536px (`quality 78`) to match the current files, and replace the same filenames so no code changes are needed.

## Labelling rules (keep after the shoot)

- A person in a photo must never be called "our pharmacist" or a "registered pharmacist" unless that is true and they have agreed in writing.
- The demo stores (Aarogya Medical Store, CityCare Hospital Pharmacy) stay fictional. Their pharmacists use illustrated avatars with the note "Illustrated avatar of a fictional pharmacist, not a real registered person."
