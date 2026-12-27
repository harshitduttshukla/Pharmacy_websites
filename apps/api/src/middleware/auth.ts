import type { Permission, RoleKey } from "@pharmasetu/shared";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { env } from "../config/env.js";
import { forbidden, HttpError, notFound, unauthorized } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import { COOKIE_ACCESS, verifyAccessToken } from "../lib/tokens.js";

function readToken(req: Request): string | null {
  const cookie = req.cookies?.[COOKIE_ACCESS];
  if (typeof cookie === "string" && cookie) return cookie;
  const h = req.headers.authorization;
  if (h?.startsWith("Bearer ")) return h.slice(7);
  return null;
}

/**
 * Resolves the authenticated user. The access token is short-lived, but we additionally confirm that its
 * session family is still active so logout, password change and admin suspension take effect immediately.
 */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = readToken(req);
  if (!token) return next();
  const claims = verifyAccessToken(token);
  if (!claims) return next();
  const session = await prisma.refreshSession.findFirst({
    where: { familyId: claims.sid, userId: claims.sub, revokedAt: null, expiresAt: { gt: new Date() } },
    select: { id: true, user: true },
  });
  const user = session?.user;
  if (!user || user.status !== "ACTIVE") return next();
  if (user.isDemo && !env.DEMO_ACCOUNTS_ENABLED) return next();
  req.user = {
    id: user.id,
    email: user.email,
    name: user.name,
    isPlatformAdmin: user.isPlatformAdmin,
    isDemo: user.isDemo,
    sessionFamily: claims.sid,
  };
  next();
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(unauthorized());
  next();
};

export const requirePlatformAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(unauthorized());
  if (!req.user.isPlatformAdmin) return next(forbidden("Platform administrator access required"));
  next();
};

/**
 * Tenant guard. The tenant id in the URL is NEVER trusted on its own: we look up the caller's membership
 * for that tenant. Non-members get 404 (no information about other tenants leaks). Platform admins are not
 * implicitly members — there is no cross-tenant impersonation.
 */
export function requireTenant(permission?: Permission): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    const tenantId = String(req.params.tenantId ?? "");
    if (!tenantId) return next(notFound("Pharmacy not found"));

    if (!req.membership || req.tenant?.id !== tenantId) {
      const m = await prisma.tenantMembership.findUnique({
        where: { tenantId_userId: { tenantId, userId: req.user.id } },
        include: { tenant: true, role: { include: { permissions: true } }, extraPermissions: true },
      });
      if (!m || m.status !== "ACTIVE") return next(notFound("Pharmacy not found"));
      if (m.tenant.status === "SUSPENDED") {
        return next(new HttpError(403, "This pharmacy account is suspended. Please contact PharmaSetu support.", "TENANT_SUSPENDED"));
      }
      const perms = new Set<Permission>([
        ...m.role.permissions.map((p) => p.key as Permission),
        ...m.extraPermissions.map((p) => p.key as Permission),
      ]);
      req.tenant = { id: m.tenant.id, slug: m.tenant.slug, name: m.tenant.name, type: m.tenant.type, status: m.tenant.status, isDemo: m.tenant.isDemo };
      req.membership = { id: m.id, role: m.role.key as RoleKey, permissions: perms };
    }
    if (permission && !req.membership.permissions.has(permission)) {
      return next(forbidden(`Missing permission: ${permission}`));
    }
    next();
  };
}

/** Inline permission check for handlers that need more than one permission. */
export function assertPermission(req: Request, permission: Permission) {
  if (!req.membership?.permissions.has(permission)) throw forbidden(`Missing permission: ${permission}`);
}
