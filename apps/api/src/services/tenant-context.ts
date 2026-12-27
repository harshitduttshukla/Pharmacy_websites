import { computeFreshness, isHospitalType, pharmacyPublicUrl } from "@pharmasetu/shared";
import { env } from "../config/env.js";
import { prisma, type Tx } from "../lib/prisma.js";

export async function ensureTenantSettings(tenantId: string, db: Tx | typeof prisma = prisma) {
  return db.tenantSettings.upsert({ where: { tenantId }, create: { tenantId }, update: {} });
}

export async function ensureWebsiteSettings(tenantId: string, db: Tx | typeof prisma = prisma) {
  return db.websiteSettings.upsert({ where: { tenantId }, create: { tenantId }, update: {} });
}

export async function latestPublication(tenantId: string, db: Tx | typeof prisma = prisma) {
  return db.stockPublication.findFirst({ where: { tenantId }, orderBy: { publishedAt: "desc" } });
}

export async function tenantFreshness(tenantId: string, now = new Date()) {
  const [settings, last] = await Promise.all([ensureTenantSettings(tenantId), latestPublication(tenantId)]);
  return { settings, last, freshness: computeFreshness(last?.publishedAt ?? null, now, settings.publishCycleDays, settings.dueSoonDays) };
}

export function disclosureFlags(tenantType: string, settings: { hospitalDisclosureEnabled: boolean; showStockQuantity: boolean; showSellingPrice: boolean }) {
  return {
    hospitalDisclosure: isHospitalType(tenantType) && settings.hospitalDisclosureEnabled,
    showStockQuantity: settings.showStockQuantity,
    showSellingPrice: settings.showSellingPrice,
  };
}

export const publicUrlFor = (slug: string) => pharmacyPublicUrl(env.PUBLIC_BASE_URL, slug);
