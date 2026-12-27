# PharmaSetu

Multi-tenant pharmacy website and weekly stock-disclosure SaaS for retail medical stores and hospital pharmacies in Uttar Pradesh, India (MVP).

Each pharmacy gets:

- a public website at `/p/<slug>` showing its licences, registered pharmacists and a **weekly published** medicine availability list;
- a dashboard to manage inventory, import Excel/CSV files and publish stock updates;
- a printable QR poster that links to its site.

A platform admin onboards pharmacies, manages plans manually and can suspend tenants.

> **Important.** PharmaSetu helps pharmacies organise and publish information. It is **not** a government service, does not certify anything and does not guarantee legal compliance. Each pharmacy remains responsible for the accuracy of what it publishes and for following the applicable rules. All demo data (pharmacies, people, licence numbers, addresses, stock and prices) is **fictional**.

## Features

- **Public pharmacy site (EN/HI).** Profile, opening hours, licences and pharmacists. Pharmacist photos appear only when consent is recorded; otherwise an illustrated avatar is shown.
  - Searchable medicine list with an availability notice, Rx notices and a "last published" freshness warning (current / due soon / overdue, shown in IST).
  - Hospital PTR/PTC price list and contact page.
  - JSON-LD, Open Graph and sitemap. Demo tenants are always `noindex`.
- **Dashboard.** Overview with live statistics and charts.
  - Medicines: TanStack table, filters, bulk actions, batches, stock adjustments, duplicate detection.
  - Stock and expiry, categories, import wizard (CSV/XLSX, column mapping, dry-run preview, row errors), CSV/XLSX export.
  - Weekly publishing with diff and immutable snapshots.
  - Price lists, licences, pharmacists, the Disclosure Readiness checklist, QR (PNG/SVG/A4 PDF poster), website customisation with live preview.
  - Staff and permissions, activity log, settings, subscription.
- **Admin (`/admin`).** Stats, pharmacies (create, change type, suspend/reactivate), users (disable/enable), plans, manual subscriptions, leads, audit log, licence types and checklist settings.
- **Marketing site (EN/HI).** Home, features, how it works, pricing, regulatory notes, live demo, contact (lead form), login, privacy, terms.
- **Security.**
  - argon2id passwords; short-lived JWT plus rotating refresh tokens in HttpOnly cookies, with reuse detection and session-family revocation.
  - Double-submit CSRF and rate limits.
  - Tenant membership checked on every tenant route; IDOR-safe lookups return 404.
  - Upload type/size validation; private documents are never served by path.
  - Append-only audit log, env validation, demo-account kill switch.

## Stack

| Layer | Technology |
| --- | --- |
| Web | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, shadcn-style components, Lucide, React Hook Form + Zod, TanStack Table, Recharts, Sonner |
| API | Node 24, Express 5, Prisma 7 (`@prisma/adapter-pg`), PostgreSQL 17, argon2, jsonwebtoken, Multer, ExcelJS, Papa Parse, qrcode, PDFKit |
| Shared | `packages/shared`: Zod schemas, constants, freshness/IST helpers, import mapping (used by both apps) |
| Tests | Vitest + Supertest (API, against a separate test DB), Playwright (end-to-end) |
| Ops | Docker Compose, Dockerfiles, Nginx, PM2, GitHub Actions |

```
pharmasetu/
├─ apps/
│  ├─ api/                 Express API, Prisma schema, migrations, seed, tests
│  └─ web/                 Next.js app (marketing, /p/[slug], /dashboard, /admin), Playwright e2e
├─ packages/shared/        Shared schemas, types and helpers
├─ infrastructure/
│  ├─ nginx/               Reverse-proxy config
│  └─ postgres/init/       Creates the test database on first start
├─ docs/                   API, deployment, demo guide, sample import files
├─ docker-compose.yml
└─ ecosystem.config.cjs    PM2
```

## Quick start (local development)

Requirements: Node.js 24 (≥ 20.12 works), npm 10+, Docker.

```bash
cp .env.example .env          # defaults work for local development
npm install
docker compose up -d          # PostgreSQL on localhost:5544 (+ pharmasetu_test database)
npm run db:migrate            # apply migrations
npm run db:seed               # reference data + demo tenants (development only)
npm run dev                   # API on :4400, web on :3000
```

Open:

| URL | What |
| --- | --- |
| http://localhost:3000 | Marketing site |
| http://localhost:3000/p/aarogya-medical-store | Demo retail pharmacy (current stock) |
| http://localhost:3000/p/citycare-hospital-pharmacy | Demo hospital pharmacy (overdue update, PTR/PTC) |
| http://localhost:3000/login | Dashboard sign-in |
| http://localhost:3000/admin | Platform admin |
| http://localhost:4400/api/health | API health |

### Demo accounts (development and demo environments only)

| Role | Email | Password |
| --- | --- | --- |
| Platform admin | admin@pharmasetu.example | DemoAdmin@2026! |
| Retail owner (Aarogya) | owner@aarogya.example | DemoOwner@2026! |
| Retail staff (Aarogya) | staff@aarogya.example | DemoStaff@2026! |
| Hospital owner (CityCare) | owner@citycare.example | DemoHospital@2026! |

These accounts exist only in seeded data. No password is in the authentication code.

- In production, demo seeding is refused unless `ALLOW_DEMO_SEED_IN_PRODUCTION=true`.
- Demo logins default to **off** when `NODE_ENV=production`.
- `DEMO_ACCOUNTS_ENABLED=false` blocks every demo login.
- `ADMIN_DEMO_LOGIN_ENABLED=false` blocks only the demo admin.

See [docs/DEMO.md](docs/DEMO.md) for a guided client walkthrough.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | API (tsx watch) and web (next dev) together |
| `npm run db:migrate` | `prisma migrate dev` (development) |
| `npm run db:deploy` | `prisma migrate deploy` (production/CI) |
| `npm run db:seed` | Seed reference data and demo tenants |
| `npm run demo:reset` | Delete and re-create only the demo tenants |
| `npm run samples` | Regenerate `docs/samples/sample-inventory-50.{xlsx,csv}` |
| `npm run test` | Shared unit tests + API integration tests (uses `TEST_DATABASE_URL`) |
| `npm run test:e2e` | Playwright scenarios (starts or reuses the dev servers, reseeds demo data) |
| `npm run typecheck` | TypeScript across all packages |
| `npm run build` | Production build of shared, API and web |
| `npm start` | Run the production builds (use PM2 on a server) |

First-time Playwright setup: `npx playwright install chromium` (run in `apps/web`).

## Testing

- `npm run test` builds the shared package, then runs:
  - `packages/shared` unit tests (freshness, IST formatting, money/expiry parsing, import mapping, schema round-trips);
  - `apps/api` integration tests against **`pharmasetu_test`**. The suite refuses to run against a database whose name does not contain "test". Covered: auth, CSRF, refresh-token reuse, lockout, tenant isolation/IDOR, permissions, medicines, imports, publishing and snapshot immutability, the public API allow-list, QR, admin suspension and subscriptions.
- `npm run test:e2e` runs 10 browser scenarios, covering marketing, the public retail site, auth and isolation, adding a medicine, Excel import, publishing, staff permissions, hospital PTR/PTC, licences and admin suspension.

## Configuration

All settings live in the single root `.env` (see [.env.example](.env.example) for every variable with comments). On startup the API validates the environment and refuses to start in production with:

- a `localhost` `PUBLIC_BASE_URL`;
- default secrets;
- `COOKIE_SECURE=false`.

QR codes, posters, canonical URLs and sitemaps always use `PUBLIC_BASE_URL`.

### Marketing site settings

The marketing site never invents business details. Anything left empty is hidden.

| Variable | Effect |
| --- | --- |
| `BUSINESS_NAME`, `BUSINESS_LEGAL_NAME`, `BUSINESS_ADDRESS`, `BUSINESS_EMAIL`, `BUSINESS_PHONE`, `BUSINESS_SUPPORT_HOURS(_HI)` | Contact block in the footer and on `/contact`. |
| `BUSINESS_WHATSAPP_NUMBER` | Digits with country code. The WhatsApp buttons appear only when this is a valid number. |
| `FOUNDER_NAME`, `FOUNDER_ROLE`, `FOUNDER_BIO(_HI)`, `FOUNDER_PHOTO_URL` | Founder section on the homepage. Shown only when the name and the bio are both set. |
| `PRICING_APPROVED` | `true` removes the "preview pricing" label and adds offers to the SoftwareApplication JSON-LD. Prices live in `apps/web/lib/marketing/pricing.ts` and are separate from the subscription plans in the database. |
| `FSDA_OFFICIAL_DOC_URL`, `FSDA_OFFICIAL_DOC_TITLE` | Links the official FSDA document once it has been verified. Until then the site shows "not yet verified". |

## Documentation

- [docs/API.md](docs/API.md): REST endpoints, auth and error format
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): VPS (Nginx + PM2), Docker, HTTPS, backups and restore
- [docs/DEMO.md](docs/DEMO.md): demo data and client walkthrough
- [docs/samples/](docs/samples/): 50-row fictional import file (XLSX and CSV)
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md): marketing design tokens, components and content rules
- [docs/competitor-research.md](docs/competitor-research.md): competitor and design-reference research, including what could not be accessed
- [docs/REDESIGN-REPORT.md](docs/REDESIGN-REPORT.md): V2 marketing redesign. Changes, tests, performance and open business decisions

## Known limitations (MVP)

- No real payment processing: subscriptions are activated manually by the platform admin. An expired plan restricts paid features (for example imports), but **never removes public disclosures**.
- No email/SMS delivery: staff invitations return a temporary password to show once; reminders are in-app notifications.
- Custom domains and subdomains are modelled and gated (`ENABLE_DOMAIN_MAPPING`) but not provisioned automatically.
- No patient records, prescriptions or identity documents are stored, by design.
- Background reminders run inside the API process: run a single API instance (or move them to a scheduler) before scaling horizontally.
- `npm audit` (December 2026) reports 7 advisories (6 high, 1 moderate), all in transitive dependencies. None has a non-breaking fix:
  - Prisma CLI: `effect`, plus `mysql2` (unused; this app uses PostgreSQL).
  - ExcelJS: `unzipper`, a Zip Slip file-write issue. The app only parses uploads in memory and never extracts archives to disk. Also `uuid`.

  Re-check before each release.
