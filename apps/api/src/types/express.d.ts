import type { Permission, RoleKey } from "@pharmasetu/shared";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; name: string; isPlatformAdmin: boolean; isDemo: boolean; sessionFamily: string };
      tenant?: { id: string; slug: string; name: string; type: "RETAIL" | "HOSPITAL" | "INPATIENT"; status: string; isDemo: boolean };
      membership?: { id: string; role: RoleKey; permissions: Set<Permission> };
    }
  }
}

export {};
