# Deploying PharmaSetu

Two supported layouts:

1. **Ubuntu VPS with Nginx and PM2** (recommended for the MVP).
2. **Docker Compose** (`--profile app`), optionally behind the same Nginx config.

Both need PostgreSQL 15+ (17 recommended) and a domain with HTTPS.

## 1. Production environment

Copy `.env.example` to `.env` at the repository root and set at least these values:

```dotenv
NODE_ENV=production
DATABASE_URL=postgresql://pharmasetu:<strong-password>@127.0.0.1:5432/pharmasetu?schema=public
PUBLIC_BASE_URL=https://pharmasetu.example.in      # used in QR codes, posters, canonical URLs and sitemaps
NEXT_PUBLIC_SITE_URL=https://pharmasetu.example.in
WEB_ORIGIN=https://pharmasetu.example.in
API_INTERNAL_URL=http://127.0.0.1:4400
JWT_ACCESS_SECRET=<48+ random bytes>
REFRESH_TOKEN_PEPPER=<48+ random bytes>
COOKIE_SECURE=true
TRUST_PROXY=loopback
UPLOAD_DIR=/var/lib/pharmasetu/uploads
# Real production: leave demo features off (these are also the production defaults)
DEMO_ACCOUNTS_ENABLED=false
ADMIN_DEMO_LOGIN_ENABLED=false
NEXT_PUBLIC_SHOW_DEMO_LOGINS=false
ALLOW_DEMO_SEED_IN_PRODUCTION=false
```

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

The API **refuses to start** in production if:

- `PUBLIC_BASE_URL` points to localhost;
- secrets still start with `change-me`;
- `COOKIE_SECURE` is not `true`.

### First platform admin

In production the seed creates reference data only: plans, roles, permissions, licence types and checklist items. It **never** creates demo accounts there. Create your own administrator with:

```bash
cd apps/api
ADMIN_EMAIL=you@yourcompany.in ADMIN_NAME="Your Name" ADMIN_PASSWORD='<long unique password>' npx tsx prisma/create-admin.ts
```

With Docker:

```bash
docker compose exec -e ADMIN_EMAIL=you@yourcompany.in -e ADMIN_NAME="Your Name" -e ADMIN_PASSWORD='<…>' api npx tsx prisma/create-admin.ts
```

The command also works to reset a lost admin password, and it revokes that admin's existing sessions.

Restrict admin logins further with `ADMIN_IP_ALLOWLIST=203.0.113.10,198.51.100.0` (exact IPs, comma separated).

### Hosted client demo (optional)

For a public **demo** server, the opposite applies:

- set `ALLOW_DEMO_SEED_IN_PRODUCTION=true`, `DEMO_ACCOUNTS_ENABLED=true` and `NEXT_PUBLIC_SHOW_DEMO_LOGINS=true`;
- keep `ADMIN_DEMO_LOGIN_ENABLED=false`, so the demo admin cannot be used publicly;
- optionally set `DEMO_RESET_INTERVAL_HOURS=24`.

Never mix demo data with real pharmacies on the same database.

## 2. Ubuntu VPS: Nginx + PM2

```bash
# Node 24 and PM2
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs nginx postgresql
sudo npm i -g pm2

# Database
sudo -u postgres psql -c "CREATE USER pharmasetu WITH PASSWORD '<strong-password>';"
sudo -u postgres psql -c "CREATE DATABASE pharmasetu OWNER pharmasetu;"

# App
sudo mkdir -p /var/lib/pharmasetu/uploads && sudo chown $USER /var/lib/pharmasetu/uploads
git clone <your-repo> /opt/pharmasetu && cd /opt/pharmasetu
cp .env.example .env && nano .env          # values from section 1
npm ci
npm run build
npm run db:deploy                           # apply migrations (never `migrate dev` in production)
npm run db:seed                             # reference data only in production
pm2 start ecosystem.config.cjs
pm2 save && pm2 startup                     # restart on boot
```

### Nginx and HTTPS

```bash
sudo cp infrastructure/nginx/pharmasetu.conf /etc/nginx/sites-available/pharmasetu
sudo sed -i 's/pharmasetu.example.in/your-domain.in/g' /etc/nginx/sites-available/pharmasetu
sudo ln -s /etc/nginx/sites-available/pharmasetu /etc/nginx/sites-enabled/
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.in -d www.your-domain.in
sudo nginx -t && sudo systemctl reload nginx
```

The config:

- redirects HTTP to HTTPS and adds HSTS;
- sends `/api/*` and `/uploads/public/*` to the API (port 4400) and everything else to Next.js (port 3000);
- blocks every other `/uploads/*` path, because private documents are streamed by the API only after an auth check;
- rate-limits `/api/auth/login`.

Keep ports 3000, 4400 and 5432 closed in the firewall:

```bash
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
```

### Updating

```bash
cd /opt/pharmasetu && git pull
npm ci && npm run build && npm run db:deploy
pm2 reload ecosystem.config.cjs
```

Run a single API instance: hourly reminders run inside the API process.

## 3. Docker Compose

```bash
cp .env.example .env   # set production values; DATABASE_URL is overridden for the container network
docker compose --profile app up -d --build
```

- **Containers.** `postgres`, `api` (applies migrations on start, then serves on 4400) and `web` (Next.js on 3000). Uploads live in the `uploads` volume.
- **Build-time values.** `API_INTERNAL_URL`, `NEXT_PUBLIC_SITE_URL` and the demo-login flags are fixed when the web image is built. Rebuild `web` after changing them.
- **Seeding.** `docker compose exec api npm run db:seed`.
- **Database password.** Change the default `POSTGRES_PASSWORD` in `docker-compose.yml` (and `DATABASE_URL` in the `api` service) before using it on a server, and do not publish port 5544 publicly.
- **Proxy.** Put the same Nginx config in front of it, or use any TLS-terminating proxy.

## 4. Backups and restore

PostgreSQL holds everything except uploaded files, so back up both.

### Nightly database backup (cron)

```bash
sudo mkdir -p /var/backups/pharmasetu && sudo chown $USER /var/backups/pharmasetu
crontab -e
# 02:30 IST daily, keep 14 days
30 21 * * * pg_dump "postgresql://pharmasetu:<pw>@127.0.0.1:5432/pharmasetu" -Fc -f /var/backups/pharmasetu/db-$(date +\%F).dump && find /var/backups/pharmasetu -name 'db-*.dump' -mtime +14 -delete
# uploads
45 21 * * * tar -czf /var/backups/pharmasetu/uploads-$(date +\%F).tgz -C /var/lib/pharmasetu uploads && find /var/backups/pharmasetu -name 'uploads-*.tgz' -mtime +14 -delete
```

With Docker:

```bash
docker compose exec -T postgres pg_dump -U pharmasetu -Fc pharmasetu > db-$(date +%F).dump
```

Copy backups off the server (for example to object storage) and **test a restore regularly**.

### Restore

```bash
pm2 stop all                                         # or: docker compose stop api web
dropdb -h 127.0.0.1 -U pharmasetu pharmasetu
createdb -h 127.0.0.1 -U pharmasetu pharmasetu
pg_restore -h 127.0.0.1 -U pharmasetu -d pharmasetu --no-owner /var/backups/pharmasetu/db-YYYY-MM-DD.dump
tar -xzf /var/backups/pharmasetu/uploads-YYYY-MM-DD.tgz -C /var/lib/pharmasetu
npm run db:deploy                                    # applies any newer migrations
pm2 start all
```

With Docker:

```bash
docker compose exec -T postgres pg_restore -U pharmasetu -d pharmasetu --clean --if-exists < db.dump
```

Published stock snapshots are protected by database triggers against `UPDATE`. A normal `pg_restore` into an empty database is unaffected.

## 5. Checklist before go-live

- [ ] `NODE_ENV=production`, real secrets, `COOKIE_SECURE=true`, HTTPS working
- [ ] `PUBLIC_BASE_URL` is the real domain: check the QR code in the dashboard
- [ ] Demo accounts disabled and no demo tenants in the database
- [ ] Own platform admin created; `ADMIN_IP_ALLOWLIST` considered
- [ ] Backups scheduled **and a restore tested**
- [ ] Firewall: only 22/80/443 open
- [ ] `npm audit` reviewed
- [ ] Privacy policy and terms reviewed by your legal adviser; regulatory wording checked for your pharmacies
