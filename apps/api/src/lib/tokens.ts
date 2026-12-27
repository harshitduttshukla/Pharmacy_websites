import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const COOKIE_ACCESS = "ps_access";
export const COOKIE_REFRESH = "ps_refresh";
export const COOKIE_CSRF = "ps_csrf";
/** HttpOnly marker (no secret inside) so the web proxy knows a refreshable session exists after the access token expires. */
export const COOKIE_SESSION = "ps_session";

export interface AccessClaims {
  sub: string;
  sid: string; // refresh-session family id: lets us revoke access immediately on logout/suspension
  adm?: boolean;
}

export function signAccessToken(claims: AccessClaims) {
  return jwt.sign(claims, env.JWT_ACCESS_SECRET, {
    algorithm: "HS256",
    expiresIn: `${env.ACCESS_TOKEN_TTL_MINUTES}m`,
    issuer: "pharmasetu-api",
    audience: "pharmasetu",
  });
}

export function verifyAccessToken(token: string): AccessClaims | null {
  try {
    const p = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
      issuer: "pharmasetu-api",
      audience: "pharmasetu",
    }) as jwt.JwtPayload;
    if (typeof p.sub !== "string" || typeof p.sid !== "string") return null;
    return { sub: p.sub, sid: p.sid, adm: Boolean(p.adm) };
  } catch {
    return null;
  }
}

/** Refresh tokens are opaque random strings; only a peppered HMAC is stored. */
export function newRefreshToken() {
  return randomBytes(48).toString("base64url");
}
export function hashRefreshToken(token: string) {
  return createHmac("sha256", env.REFRESH_TOKEN_PEPPER).update(token).digest("hex");
}

export function newCsrfToken() {
  return randomBytes(24).toString("base64url");
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

const base: CookieOptions = { httpOnly: true, secure: env.COOKIE_SECURE, sameSite: "lax", path: "/" };

export function setAuthCookies(res: Response, access: string, refresh: string, keepCsrf?: string) {
  res.cookie(COOKIE_ACCESS, access, { ...base, maxAge: env.ACCESS_TOKEN_TTL_MINUTES * 60_000 });
  res.cookie(COOKIE_REFRESH, refresh, { ...base, path: "/api/auth", maxAge: env.REFRESH_TOKEN_TTL_DAYS * 86_400_000 });
  // CSRF token is readable by our own JS (double-submit pattern) but useless to other origins.
  res.cookie(COOKIE_CSRF, keepCsrf && /^[A-Za-z0-9_-]{20,64}$/.test(keepCsrf) ? keepCsrf : newCsrfToken(), { ...base, httpOnly: false, maxAge: env.REFRESH_TOKEN_TTL_DAYS * 86_400_000 });
  res.cookie(COOKIE_SESSION, "1", { ...base, maxAge: env.REFRESH_TOKEN_TTL_DAYS * 86_400_000 });
}

export function clearAuthCookies(res: Response) {
  res.clearCookie(COOKIE_ACCESS, { ...base });
  res.clearCookie(COOKIE_REFRESH, { ...base, path: "/api/auth" });
  res.clearCookie(COOKIE_CSRF, { ...base, httpOnly: false });
  res.clearCookie(COOKIE_SESSION, { ...base });
}
