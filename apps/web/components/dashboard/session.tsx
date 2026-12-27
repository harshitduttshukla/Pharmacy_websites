"use client";

import type { MembershipSummary, MeResponse, Permission } from "@pharmasetu/shared";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";

interface SessionValue {
  me: MeResponse;
  membership: MembershipSummary;
  tenantId: string;
  can: (p: Permission) => boolean;
  /** Builds a tenant-scoped API path: t("/medicines") → /api/tenants/:id/medicines */
  t: (path: string) => string;
  switchTenant: (id: string) => void;
  refreshMe: () => Promise<void>;
}

const Ctx = createContext<SessionValue | null>(null);
const ACTIVE_KEY = "ps_active_tenant";

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSession must be used inside <SessionProvider>");
  return v;
}

export function SessionProvider({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [active, setActive] = useState<string | null>(null);

  const refreshMe = useCallback(async () => {
    try {
      const m = await api<MeResponse>("/api/auth/me");
      if (m.memberships.length === 0) {
        router.replace(m.user.isPlatformAdmin ? "/admin" : "/login");
        return;
      }
      setMe(m);
      const stored = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_KEY) : null;
      setActive((cur) => {
        const pick = [cur, stored].find((id) => id && m.memberships.some((x) => x.tenantId === id));
        return pick ?? m.memberships[0]!.tenantId;
      });
    } catch {
      router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`);
    }
  }, [router]);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const value = useMemo<SessionValue | null>(() => {
    if (!me || !active) return null;
    const membership = me.memberships.find((m) => m.tenantId === active) ?? me.memberships[0]!;
    const perms = new Set(membership.permissions);
    return {
      me,
      membership,
      tenantId: membership.tenantId,
      can: (p) => perms.has(p),
      t: (path) => `/api/tenants/${membership.tenantId}${path}`,
      switchTenant: (id) => {
        localStorage.setItem(ACTIVE_KEY, id);
        setActive(id);
        router.push("/dashboard");
      },
      refreshMe,
    };
  }, [me, active, refreshMe, router]);

  if (!value) return <>{fallback}</>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
