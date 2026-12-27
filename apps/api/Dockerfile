# syntax=docker/dockerfile:1
# PharmaSetu API — build from the repository root:  docker build -f apps/api/Dockerfile .
FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace @pharmasetu/shared --workspace @pharmasetu/api --include-workspace-root
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @pharmasetu/shared && npm run build -w @pharmasetu/api

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates tini && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
# Full dependency tree is kept so `prisma migrate deploy` and the seed script can run in this image.
COPY --from=build /app /app
RUN mkdir -p /data/uploads && chown -R node:node /data /app/apps/api
USER node
WORKDIR /app/apps/api
EXPOSE 4400
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:'+(process.env.API_PORT||4400)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["/usr/bin/tini", "--"]
# Apply pending migrations, then start. (Migrations are additive and safe to re-run.)
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
