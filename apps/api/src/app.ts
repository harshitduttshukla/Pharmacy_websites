import { join } from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { allowedOrigins, env, uploadRoot } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./lib/errors.js";
import { prisma } from "./lib/prisma.js";
import { authenticate } from "./middleware/auth.js";
import { apiLimiter, csrfProtection, publicLimiter } from "./middleware/security.js";
import { adminRouter } from "./routes/admin.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { publicRouter } from "./routes/public.routes.js";
import { tenantRouter } from "./routes/tenant/index.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", env.TRUST_PROXY === "true" ? true : env.TRUST_PROXY === "false" ? false : env.TRUST_PROXY);
  app.set("query parser", "simple");

  app.use(
    helmet({
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], imgSrc: ["'self'", "data:"], frameAncestors: ["'none'"] } },
      crossOriginResourcePolicy: { policy: "same-site" },
    }),
  );
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token", "Authorization"],
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  // Public uploads (logos, pharmacist photos, price lists). Private files are never under this path.
  app.use(
    "/uploads/public",
    express.static(join(uploadRoot, "public"), {
      index: false,
      dotfiles: "deny",
      maxAge: "7d",
      setHeaders: (res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox");
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      },
    }),
  );

  app.get("/api/health", async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, time: new Date().toISOString() });
  });

  app.use("/api", authenticate, csrfProtection);
  app.use("/api/auth", apiLimiter, authRouter);
  app.use("/api/public", publicLimiter, publicRouter);
  app.use("/api/tenants/:tenantId", apiLimiter, tenantRouter);
  app.use("/api/admin", apiLimiter, adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
