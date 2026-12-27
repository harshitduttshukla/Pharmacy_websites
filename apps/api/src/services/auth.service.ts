import { randomUUID } from "node:crypto";
import type { MeResponse, Permission, RoleKey } from "@pharmasetu/shared";
import argon2 from "argon2";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { hashRefreshToken, newRefreshToken, signAccessToken } from "../lib/tokens.js";

export const ARGON_OPTS = { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

export const hashPassword = (pw: string) => argon2.hash(pw, ARGON_OPTS);

let dummyHash: string | null = null;
/** Verifies against a dummy hash so unknown emails take as long as wrong passwords (no user enumeration). */
export async function burnPasswordCheck(pw: string) {
  dummyHash ??= await argon2.hash("dummy-password-for-timing", ARGON_OPTS);
  await argon2.verify(dummyHash, pw).catch(() => false);
}

export async function createSession(userId: string, isAdmin: boolean, meta: { ip?: string; userAgent?: string }, familyId: string = randomUUID()) {
  const refresh = newRefreshToken();
  const session = await prisma.refreshSession.create({
    data: {
      userId,
      familyId,
      tokenHash: hashRefreshToken(refresh),
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86_400_000),
      ip: meta.ip?.slice(0, 64),
      userAgent: meta.userAgent?.slice(0, 300),
    },
  });
  const access = signAccessToken({ sub: userId, sid: familyId, adm: isAdmin || undefined });
  return { access, refresh, session };
}

export async function revokeFamily(familyId: string, reason: string) {
  await prisma.refreshSession.updateMany({ where: { familyId, revokedAt: null }, data: { revokedAt: new Date(), revokeReason: reason } });
}

export async function revokeAllUserSessions(userId: string, reason: string, exceptFamily?: string) {
  await prisma.refreshSession.updateMany({
    where: { userId, revokedAt: null, ...(exceptFamily ? { NOT: { familyId: exceptFamily } } : {}) },
    data: { revokedAt: new Date(), revokeReason: reason },
  });
}

export async function buildMe(userId: string): Promise<MeResponse> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      memberships: {
        where: { status: "ACTIVE" },
        include: { tenant: true, role: { include: { permissions: true } }, extraPermissions: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  return {
    user: { id: user.id, email: user.email, name: user.name, isPlatformAdmin: user.isPlatformAdmin, isDemo: user.isDemo },
    memberships: user.memberships.map((m) => ({
      membershipId: m.id,
      tenantId: m.tenantId,
      tenantName: m.tenant.name,
      tenantSlug: m.tenant.slug,
      tenantType: m.tenant.type,
      tenantStatus: m.tenant.status,
      role: m.role.key as RoleKey,
      permissions: [...new Set([...m.role.permissions, ...m.extraPermissions].map((p) => p.key as Permission))],
    })),
  };
}
