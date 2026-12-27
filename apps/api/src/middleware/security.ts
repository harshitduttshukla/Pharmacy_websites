import type { RequestHandler } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { env, isProd } from "../config/env.js";
import { HttpError } from "../lib/errors.js";
import { COOKIE_ACCESS, COOKIE_CSRF, COOKIE_REFRESH, safeEqual } from "../lib/tokens.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const CSRF_EXEMPT = new Set(["/api/auth/login", "/api/public/leads"]);

/**
 * Double-submit CSRF protection for cookie-authenticated, state-changing requests.
 * Requests authenticated with a Bearer header (no cookies) are not CSRF-able and skip the check.
 */
export const csrfProtection: RequestHandler = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method) || CSRF_EXEMPT.has(req.baseUrl + req.path)) return next();
  const hasSessionCookie = Boolean(req.cookies?.[COOKIE_ACCESS] || req.cookies?.[COOKIE_REFRESH]);
  if (!hasSessionCookie) return next();
  const cookie = req.cookies?.[COOKIE_CSRF];
  const header = req.get("x-csrf-token");
  if (typeof cookie !== "string" || !header || !safeEqual(cookie, header)) {
    return next(new HttpError(403, "Security token missing or invalid. Please refresh the page and try again.", "CSRF"));
  }
  next();
};

const skip = () => env.RATE_LIMIT_DISABLED;
const handler: RequestHandler = (_req, res) => {
  res.status(429).json({ error: { code: "RATE_LIMITED", message: "Too many requests. Please wait a moment and try again." } });
};

export const apiLimiter = rateLimit({
  windowMs: 60_000,
  limit: 600,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip,
  handler,
});

export const publicLimiter = rateLimit({
  windowMs: 60_000,
  limit: 240,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip,
  handler,
});

/** Brute-force protection for login: per IP + email. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: isProd ? 10 : 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? "")}|${String(req.body?.email ?? "").toLowerCase()}`,
  skip,
  handler,
});

export const leadLimiter = rateLimit({
  windowMs: 60 * 60_000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip,
  handler,
});
