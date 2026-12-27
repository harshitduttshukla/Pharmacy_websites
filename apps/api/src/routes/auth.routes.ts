import { changePasswordSchema, loginSchema } from "@pharmasetu/shared";
import argon2 from "argon2";
import { Router } from "express";
import { adminIpAllowlist, env } from "../config/env.js";
import { audit } from "../lib/audit.js";
import { forbidden, HttpError, parse, unauthorized } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import { clearAuthCookies, COOKIE_CSRF, COOKIE_REFRESH, hashRefreshToken, setAuthCookies } from "../lib/tokens.js";
import { requireAuth } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/security.js";
import {
  buildMe,
  burnPasswordCheck,
  createSession,
  hashPassword,
  revokeAllUserSessions,
  revokeFamily,
} from "../services/auth.service.js";

export const authRouter = Router();

const INVALID = () => new HttpError(401, "Invalid email or password", "INVALID_CREDENTIALS");
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

authRouter.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = parse(loginSchema, req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    await burnPasswordCheck(password);
    throw INVALID();
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new HttpError(429, "Too many failed attempts. Please try again in a few minutes.", "ACCOUNT_LOCKED");
  }
  const ok = await argon2.verify(user.passwordHash, password).catch(() => false);
  if (!ok) {
    const failed = user.failedLogins + 1;
    await prisma.user.update({
      where: { id: user.id },
      data: failed >= MAX_FAILED ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } : { failedLogins: failed },
    });
    await audit({ userId: user.id, action: "auth.login_failed", summary: `Failed login for ${user.email}`, ip: req.ip });
    throw INVALID();
  }
  if (user.status !== "ACTIVE") throw forbidden("This account has been disabled.");
  if (user.isDemo && !env.DEMO_ACCOUNTS_ENABLED) throw forbidden("Demo accounts are disabled in this environment.");
  if (user.isPlatformAdmin) {
    if (user.isDemo && !env.ADMIN_DEMO_LOGIN_ENABLED) throw forbidden("Platform admin demo login is disabled on this server.");
    if (adminIpAllowlist.length && !adminIpAllowlist.includes(req.ip ?? "")) throw forbidden("Admin login is not allowed from this network.");
  } else {
    // Users whose every pharmacy is suspended cannot sign in.
    const active = await prisma.tenantMembership.count({ where: { userId: user.id, status: "ACTIVE", tenant: { status: { not: "SUSPENDED" } } } });
    const any = await prisma.tenantMembership.count({ where: { userId: user.id, status: "ACTIVE" } });
    if (any > 0 && active === 0) throw new HttpError(403, "This pharmacy account is suspended. Please contact PharmaSetu support.", "TENANT_SUSPENDED");
    if (any === 0) throw forbidden("Your account is not linked to any pharmacy.");
  }

  const { access, refresh } = await createSession(user.id, user.isPlatformAdmin, { ip: req.ip, userAgent: req.get("user-agent") });
  await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
  await audit({ userId: user.id, action: "auth.login", summary: `${user.email} signed in`, ip: req.ip });
  setAuthCookies(res, access, refresh);
  res.json(await buildMe(user.id));
});

authRouter.post("/refresh", async (req, res) => {
  const token = req.cookies?.[COOKIE_REFRESH];
  if (typeof token !== "string" || !token) throw unauthorized("Session expired");
  const session = await prisma.refreshSession.findUnique({ where: { tokenHash: hashRefreshToken(token) }, include: { user: true } });
  if (!session) {
    clearAuthCookies(res);
    throw unauthorized("Session expired");
  }
  if (session.revokedAt) {
    // A concurrent refresh from another tab rotated this token moments ago: benign race, don't nuke the family.
    if (session.revokeReason === "rotated" && Date.now() - session.revokedAt.getTime() < 15_000) {
      throw new HttpError(401, "Session refreshed in another tab", "REFRESH_RACE");
    }
    // Otherwise a rotated-out token is being replayed: assume theft and revoke the whole session family.
    if (session.revokeReason === "rotated") {
      await revokeFamily(session.familyId, "reuse_detected");
      await audit({ userId: session.userId, action: "auth.refresh_reuse", summary: "Refresh token reuse detected — sessions revoked", ip: req.ip });
    }
    clearAuthCookies(res);
    throw unauthorized("Session expired");
  }
  if (session.expiresAt < new Date() || session.user.status !== "ACTIVE" || (session.user.isDemo && !env.DEMO_ACCOUNTS_ENABLED)) {
    await revokeFamily(session.familyId, "expired_or_disabled");
    clearAuthCookies(res);
    throw unauthorized("Session expired");
  }
  const next = await createSession(session.userId, session.user.isPlatformAdmin, { ip: req.ip, userAgent: req.get("user-agent") }, session.familyId);
  await prisma.refreshSession.update({
    where: { id: session.id },
    data: { revokedAt: new Date(), revokeReason: "rotated", replacedById: next.session.id, lastUsedAt: new Date() },
  });
  setAuthCookies(res, next.access, next.refresh, req.cookies?.[COOKIE_CSRF]);
  res.json({ ok: true });
});

authRouter.post("/logout", async (req, res) => {
  const token = req.cookies?.[COOKIE_REFRESH];
  if (typeof token === "string" && token) {
    const s = await prisma.refreshSession.findUnique({ where: { tokenHash: hashRefreshToken(token) } });
    if (s) {
      await revokeFamily(s.familyId, "logout");
      await audit({ userId: s.userId, action: "auth.logout", summary: "Signed out", ip: req.ip });
    }
  } else if (req.user) {
    await revokeFamily(req.user.sessionFamily, "logout");
  }
  clearAuthCookies(res);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  res.json(await buildMe(req.user!.id));
});

authRouter.post("/change-password", requireAuth, async (req, res) => {
  if (req.user!.isDemo) throw forbidden("Demo accounts cannot change their password.");
  const { currentPassword, newPassword } = parse(changePasswordSchema, req.body);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
  if (!(await argon2.verify(user.passwordHash, currentPassword).catch(() => false))) {
    throw new HttpError(400, "Current password is incorrect", "VALIDATION_ERROR", { fieldErrors: { currentPassword: "Incorrect password" } });
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(newPassword) } });
  await revokeAllUserSessions(user.id, "password_changed", req.user!.sessionFamily);
  await audit({ userId: user.id, action: "auth.password_changed", summary: "Password changed; other sessions signed out", ip: req.ip });
  res.json({ ok: true });
});
