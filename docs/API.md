# PharmaSetu API

Base URL: the web origin, for example `https://pharmasetu.example.in/api/...`. Next.js (or Nginx) forwards `/api/*` to the Express API on port 4400, so browsers only ever talk to one origin. JSON in, JSON out. Money values are **strings** with two decimals, such as `"32.50"`. Dates are ISO-8601 in UTC, and the UI renders them in IST.

## Authentication

| Cookie | Purpose |
| --- | --- |
| `ps_access` | JWT access token, HttpOnly, 15 min |
| `ps_refresh` | Opaque refresh token, HttpOnly, `Path=/api/auth`, rotated on every refresh |
| `ps_csrf` | CSRF token (readable by JS) |
| `ps_session` | HttpOnly marker used by the web proxy to detect a session |

- **CSRF.** Every `POST/PUT/PATCH/DELETE` (except login and the public lead form) must send the `ps_csrf` value in the `x-csrf-token` header. Without it the request fails with `403 CSRF`.
- **Refresh reuse.** Replaying a rotated refresh token outside a 15-second race window revokes the whole session family.
- **Revocation checks.** Session revocation, user disabling and tenant suspension are checked on every request.
- **Lockout.** Five failed logins lock the account for 15 minutes (`429 ACCOUNT_LOCKED`).

## Errors

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Please check the highlighted fields", "details": { "fieldErrors": { "mrp": "Enter a valid amount" } } } }
```

| Status | Meaning |
| --- | --- |
| 400 | `VALIDATION_ERROR` / `BAD_REQUEST` |
| 401 | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| 402 | `PLAN_LIMIT`: feature not in the current plan or plan expired |
| 403 | `FORBIDDEN`, `CSRF`, `TENANT_SUSPENDED` |
| 404 | `NOT_FOUND`: also returned for resources of other tenants, to avoid disclosure |
| 409 | `CONFLICT`, e.g. duplicate SKU or slug |
| 429 | `RATE_LIMITED`, `ACCOUNT_LOCKED` |

Paginated lists return `{ items, total, page, pageSize, totalPages }`.

## Auth: `/api/auth`

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/login` | `{ email, password }` → `{ user, memberships[] }`, sets cookies |
| POST | `/refresh` | Rotates tokens |
| POST | `/logout` | Revokes the session family |
| GET | `/me` | Current user, memberships, permissions |
| POST | `/change-password` | `{ currentPassword, newPassword }`; revokes other sessions; 403 for demo users |

## Public: `/api/public` (no auth)

Public responses only contain allow-listed fields from the **latest published snapshot**. They never include purchase prices, batch numbers, supplier data, internal IDs or private documents. PTR/PTC appear only in hospital disclosure mode.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/pharmacies/:slug` | Profile, licences (public ones), pharmacists (photo only with consent), freshness, `indexable` |
| GET | `/pharmacies/:slug/medicines` | `q, categoryId, availability, rx, manufacturer, dosageForm, sort, page, pageSize≤100` |
| GET | `/pharmacies/:slug/medicines/:medicineSlug` | `{ item, related, publication }` |
| GET | `/pharmacies/:slug/price-list` | Public price-list documents, plus PTR/PTC table for hospitals |
| GET | `/sitemap` | Indexable, active, non-demo pharmacies |
| GET | `/plans` | Active plans for the pricing page |
| GET | `/demo-pharmacies` | Demo tenant links |
| GET | `/resolve-host` | Host → slug (custom-domain readiness) |
| POST | `/leads` | Demo/callback request (honeypot field `website` must be empty; rate limited) |

Suspended tenants and unpublished websites return 404.

## Tenant: `/api/tenants/:tenantId`

Every route checks that the signed-in user has an **active membership** in `:tenantId` (otherwise 404) and the listed permission (otherwise 403). Suspended tenants get 403 `TENANT_SUSPENDED`.

Permissions by role:

- **Owners** have all permissions.
- **Staff** have `dashboard.view`, `medicines.read`, `medicines.write`, `inventory.import`, `stock.prepare` and `activity.view` by default. Owners may also grant `stock.publish` and `pricelists.manage`.

### Overview

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/dashboard` | dashboard.view |
| GET | `/notifications` · POST `/notifications/read-all` · POST `/notifications/:id/read` | dashboard.view |
| GET | `/activity` | activity.view |
| GET | `/compliance` (Disclosure Readiness checklist) | dashboard.view |
| POST | `/compliance/counter-confirmation` | profile.manage |
| GET | `/subscription` | subscription.view |

### Medicines and inventory

| Method | Path | Permission |
| --- | --- | --- |
| GET / POST | `/categories` · PUT / DELETE `/categories/:id` | medicines.read / medicines.write |
| GET | `/medicines` (`q, categoryId, availability, manufacturer, dosageForm, rx, kind, status=active\|archived\|all, expiring, sort, dir, page, pageSize`) | medicines.read |
| GET | `/medicines/facets`, `/medicines/duplicates?brandName&strength&packSize`, `/medicines/:id` | medicines.read |
| POST | `/medicines` | medicines.write |
| PUT | `/medicines/:id` (partial) | medicines.write |
| POST | `/medicines/:id/stock` `{ mode: "SET"\|"DELTA", quantity, note }` | medicines.write |
| POST | `/medicines/bulk`: `archive`, `restore`, `setPublic`, `setCategory`, `setStock` (ids of other tenants are ignored) | medicines.write |
| POST | `/medicines/:id/image`, `/medicines/:id/batches` · DELETE `/medicines/:id/batches/:batchId` | medicines.write |
| GET | `/inventory/expiring`, `/inventory/transactions` | medicines.read |

### Import and export

Upload field name: `file` (CSV or XLSX, `MAX_UPLOAD_MB`).

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/imports/template.xlsx` | Template workbook |
| POST | `/imports` | Upload → `{ id, headers, totalRows, suggestedMapping, fields, sampleRows }` |
| POST | `/imports/:id/preview` | `{ mode: "FULL"\|"STOCK_ONLY", mapping }` → `{ summary: { totalRows, create, update, unchanged, errors, warnings }, rows, errors }` (dry run) |
| POST | `/imports/:id/commit` | `{ mode, mapping, skipInvalid, confirmUpdates }`. Runs in one transaction. Updates require `confirmUpdates: true` and row errors require `skipInvalid: true` |
| GET | `/imports`, `/imports/:id`, `/imports/:id/errors.xlsx` | History and error report |
| GET | `/export/medicines.csv` · `/export/medicines.xlsx` | Formula-injection-safe export |

All import routes need the `inventory.import` permission and the plan feature `excel_import`.

### Weekly stock publishing

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/publications/preview` (counts, diff vs. last snapshot, public preview) | stock.prepare |
| POST | `/publications` `{ confirm: true, note? }`: creates an immutable snapshot | stock.publish |
| GET | `/publications`, `/publications/:id?page&pageSize` | medicines.read |

Snapshots (`StockPublication`, `StockPublicationItem`) cannot be changed: database triggers reject any `UPDATE`. There is no delete endpoint. Rows disappear only if the tenant itself is deleted, and the app never deletes tenants; it suspends them. Publishing is serialised per tenant with an advisory lock.

### Disclosures, website and staff

| Method | Path | Permission |
| --- | --- | --- |
| PUT | `/profile` · POST / DELETE `/profile/logo` | profile.manage |
| GET | `/licences`, `/pharmacists`, `/price-lists`, `/settings`, `/website`, `/profile` | dashboard.view |
| POST | `/licences` · PUT / DELETE `/licences/:id` · POST / GET `/licences/:id/document` (private file) | profile.manage |
| POST | `/pharmacists` · PUT / DELETE `/pharmacists/:id` · POST `/pharmacists/:id/photo`, `/pharmacists/:id/photo-consent` | profile.manage |
| POST | `/price-lists` · PUT / DELETE `/price-lists/:id` | pricelists.manage |
| PUT | `/settings` | settings.manage |
| PUT | `/website` · POST / DELETE `/website/cover` | website.manage |
| GET | `/qr` (URL), `/qr.png`, `/qr.svg`, `/qr/poster.pdf` | dashboard.view |
| GET / POST | `/staff` · PUT `/staff/:membershipId` | staff.manage |

`POST /staff` returns a one-time `temporaryPassword` and is disabled for demo accounts.

## Admin: `/api/admin` (platform admin only)

The platform admin is **not** a member of any pharmacy. Admin endpoints return aggregate data, not private inventory.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/stats` | Platform totals |
| GET / POST | `/tenants` | List; create pharmacy plus owner (`name, slug, type, ownerName, ownerEmail, ownerPassword, planKey?`) |
| GET / PUT | `/tenants/:id` | Detail with counts; change name/type |
| POST | `/tenants/:id/suspend` `{ reason }` · `/tenants/:id/activate` | Suspension revokes sessions and hides the public site |
| GET | `/users` · POST `/users/:id/disable\|enable` | |
| GET / POST | `/plans` · PUT `/plans/:id` | |
| GET / POST | `/subscriptions` | Manual activation `{ tenantId, planKey, status, startsAt, endsAt, graceDays, notes }`; history is kept |
| GET | `/audit-logs`, `/leads` · POST `/leads/:id/status` | |
| GET | `/settings` · PUT `/settings/licence-types` · PUT `/settings/checklist/:key` | |

## Health

`GET /api/health` → `{ ok: true, time }` (checks the database connection).
