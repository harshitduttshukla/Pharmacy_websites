import { HttpError } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";

/**
 * Billing & entitlements.
 *
 * The MVP uses manual activation by the platform admin. Payment providers (e.g. Razorpay) plug in behind
 * `BillingProvider` later: they create checkouts and translate webhooks into the same `activateSubscription`
 * calls the manual flow uses. Required public disclosures are NEVER removed because a payment failed —
 * an expired subscription only restricts convenience features after a grace period.
 */
export interface BillingProvider {
  readonly name: string;
  /** Starts a payment for a plan; returns a provider checkout reference / URL. */
  createCheckout(input: { tenantId: string; planKey: string; period: "monthly" | "yearly" }): Promise<{ checkoutUrl: string; reference: string }>;
  /** Verifies and applies a provider webhook (signature verification belongs here). */
  handleWebhook(rawBody: Buffer, signature: string | undefined): Promise<void>;
}

export class ManualBillingProvider implements BillingProvider {
  readonly name = "manual";
  async createCheckout(): Promise<never> {
    throw new HttpError(400, "Online payment is not enabled. Contact PharmaSetu to activate your plan.", "BILLING_MANUAL");
  }
  async handleWebhook(): Promise<never> {
    throw new HttpError(404, "No billing webhooks configured", "NOT_FOUND");
  }
}

export const billingProvider: BillingProvider = new ManualBillingProvider();

export const FEATURE = {
  EXCEL_IMPORT: "excel_import",
  HOSPITAL_MODE: "hospital_mode",
  PRICE_LISTS: "price_lists",
  CUSTOM_DOMAIN: "custom_domain",
  MULTI_BRANCH: "multi_branch",
  STAFF_ACCOUNTS: "staff_accounts",
} as const;

/** Limits that apply when a tenant has no subscription record yet (trial defaults). */
const TRIAL_DEFAULTS: { maxMedicines: number; maxStaff: number; features: string[] } = { maxMedicines: 500, maxStaff: 1, features: [FEATURE.EXCEL_IMPORT, FEATURE.PRICE_LISTS, FEATURE.STAFF_ACCOUNTS] };

export type EffectiveStatus = "TRIAL" | "ACTIVE" | "GRACE" | "EXPIRED" | "CANCELLED" | "NONE";

export async function getEntitlements(tenantId: string, now = new Date()) {
  const sub = await prisma.subscription.findFirst({ where: { tenantId }, orderBy: { createdAt: "desc" }, include: { plan: true } });
  if (!sub) {
    return { status: "NONE" as EffectiveStatus, plan: null, subscription: null, ...TRIAL_DEFAULTS, restricted: false };
  }
  let status: EffectiveStatus = sub.status;
  if ((status === "ACTIVE" || status === "TRIAL" || status === "GRACE") && sub.endsAt && sub.endsAt < now) {
    status = sub.graceEndsAt && sub.graceEndsAt > now ? "GRACE" : "EXPIRED";
  }
  const restricted = status === "EXPIRED" || status === "CANCELLED";
  return {
    status,
    plan: sub.plan,
    subscription: sub,
    maxMedicines: sub.plan.maxMedicines,
    maxStaff: sub.plan.maxStaff,
    features: restricted ? [] : sub.plan.features,
    restricted,
  };
}

export async function assertFeature(tenantId: string, feature: string, label: string) {
  const e = await getEntitlements(tenantId);
  if (!e.features.includes(feature)) {
    throw new HttpError(
      402,
      e.restricted
        ? `Your subscription has expired, so ${label} is paused. Public disclosures stay online — contact PharmaSetu to renew.`
        : `${label} is not included in your current plan.`,
      "PLAN_LIMIT",
    );
  }
}

export async function assertMedicineCapacity(tenantId: string, adding: number) {
  const e = await getEntitlements(tenantId);
  if (e.maxMedicines <= 0) return;
  const current = await prisma.medicine.count({ where: { tenantId, archivedAt: null } });
  if (current + adding > e.maxMedicines) {
    throw new HttpError(402, `Your plan allows up to ${e.maxMedicines} active medicines (currently ${current}).`, "PLAN_LIMIT");
  }
}
