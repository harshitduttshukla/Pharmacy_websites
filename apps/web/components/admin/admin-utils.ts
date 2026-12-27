import type { Freshness, TenantType } from "@pharmasetu/shared";

export interface AdminTenantRow {
  id: string;
  name: string;
  slug: string;
  type: TenantType;
  status: "ONBOARDING" | "ACTIVE" | "SUSPENDED";
  isDemo: boolean;
  owner: { email: string; name: string } | null;
  websitePublished: boolean;
  publicUrl: string;
  medicineCount: number;
  freshness: Freshness;
  onboarding: number;
  subscription: { plan: string | null; status: string };
}

export const statusVariant = (s: string): "success" | "danger" | "warning" => (s === "ACTIVE" ? "success" : s === "SUSPENDED" ? "danger" : "warning");

