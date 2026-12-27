# syntax=docker/dockerfile:1
# PharmaSetu web — build from the repository root:  docker build -f apps/web/Dockerfile .
FROM node:24-bookworm-slim AS build
WORKDIR /app
# Rewrites (/api → API) and NEXT_PUBLIC_* values are fixed at build time.
ARG API_INTERNAL_URL=http://api:4400
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG NEXT_PUBLIC_SHOW_DEMO_LOGINS=false
ARG ADMIN_DEMO_LOGIN_ENABLED=false
ENV API_INTERNAL_URL=$API_INTERNAL_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_SHOW_DEMO_LOGINS=$NEXT_PUBLIC_SHOW_DEMO_LOGINS \
    ADMIN_DEMO_LOGIN_ENABLED=$ADMIN_DEMO_LOGIN_ENABLED \
    NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace @pharmasetu/shared --workspace @pharmasetu/web --include-workspace-root
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN npm run build -w @pharmasetu/shared && npm run build -w @pharmasetu/web

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends tini && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app /app
USER node
WORKDIR /app/apps/web
EXPOSE 3000
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["npx", "next", "start", "-p", "3000"]
