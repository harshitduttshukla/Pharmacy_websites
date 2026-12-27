import { DEFAULT_LICENCE_TYPES } from "@pharmasetu/shared";
import { prisma } from "../lib/prisma.js";

export type LicenceType = { key: string; label: string; description: string };

/** Licence types are configurable by the platform admin (government clarifications may add/rename forms). */
export async function getLicenceTypes(): Promise<LicenceType[]> {
  const row = await prisma.platformSetting.findUnique({ where: { key: "licenceTypes" } });
  const v = row?.value as LicenceType[] | undefined;
  return Array.isArray(v) && v.length ? v : DEFAULT_LICENCE_TYPES;
}

export async function licenceTypeLabel(key: string) {
  return (await getLicenceTypes()).find((t) => t.key === key)?.label ?? key;
}
