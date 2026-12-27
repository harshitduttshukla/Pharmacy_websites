import type { ReadinessItem, ReadinessReport, TenantType } from "@pharmasetu/shared";
import { prisma } from "../lib/prisma.js";
import { tenantFreshness } from "./tenant-context.js";

/** Default checklist definition (seeded into ComplianceChecklistItem; admins may deactivate/relabel items). */
export const DEFAULT_CHECKLIST: { key: string; label: string; labelHi: string; description: string; appliesTo: TenantType[] }[] = [
  { key: "pharmacy_name", label: "Pharmacy name provided", labelHi: "फार्मेसी का नाम दिया गया", description: "Legal / display name of the pharmacy.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "licence_holder", label: "Licence holder provided", labelHi: "लाइसेंस धारक का नाम दिया गया", description: "Name of the drug licence holder.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "licence_numbers", label: "Licence numbers provided", labelHi: "लाइसेंस नंबर दिए गए", description: "At least one drug licence published (e.g. Form 20 / 21).", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "premises_address", label: "Premises address provided", labelHi: "परिसर का पता दिया गया", description: "Licensed premises address on profile and licence.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "pharmacist_name", label: "Pharmacist name provided", labelHi: "फार्मासिस्ट का नाम दिया गया", description: "At least one currently appointed pharmacist shown publicly.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "pharmacist_registration", label: "Pharmacist registration provided", labelHi: "फार्मासिस्ट पंजीकरण संख्या दी गई", description: "Registration number of every public pharmacist.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "pharmacist_photo", label: "Pharmacist photograph provided", labelHi: "फार्मासिस्ट की फोटो दी गई", description: "Photograph uploaded with a recorded publication authorisation.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "stock_publication_exists", label: "Stock publication exists", labelHi: "स्टॉक प्रकाशित किया गया", description: "At least one confirmed stock publication.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "stock_publication_current", label: "Weekly stock publication is current", labelHi: "साप्ताहिक स्टॉक अपडेट वर्तमान है", description: "Stock published within the configured weekly cycle.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "price_list_available", label: "Manufacturer price list available", labelHi: "निर्माता मूल्य सूची उपलब्ध", description: "At least one manufacturer-provided price list published, where applicable.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "hospital_price_fields", label: "Hospital price fields completed", labelHi: "अस्पताल मूल्य फ़ील्ड पूर्ण", description: "PTR and PTC filled for every public item, with hospital disclosure enabled.", appliesTo: ["HOSPITAL", "INPATIENT"] },
  { key: "website_published", label: "Public website URL configured", labelHi: "सार्वजनिक वेबसाइट URL सक्रिय", description: "The public pharmacy website is switched on.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "qr_generated", label: "Counter QR code generated", labelHi: "काउंटर QR कोड बनाया गया", description: "QR code or poster downloaded at least once.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
  { key: "counter_display_confirmed", label: "URL / QR displayed at counter (owner confirmation)", labelHi: "काउंटर पर URL / QR प्रदर्शित (स्वामी पुष्टि)", description: "Owner's own confirmation that the URL or QR poster is displayed at the physical counter.", appliesTo: ["RETAIL", "HOSPITAL", "INPATIENT"] },
];

export async function evaluateReadiness(tenantId: string): Promise<ReadinessReport> {
  const tenant = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    include: {
      profile: true,
      website: true,
      licences: true,
      pharmacists: true,
      priceLists: { where: { isPublic: true }, select: { id: true } },
    },
  });
  let defs = await prisma.complianceChecklistItem.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  if (defs.length === 0) defs = DEFAULT_CHECKLIST.map((d, i) => ({ ...d, id: d.key, isActive: true, sortOrder: i, updatedAt: new Date() }));
  const { settings, last, freshness } = await tenantFreshness(tenantId);
  const p = tenant.profile;
  const publicLicences = tenant.licences.filter((l) => l.isPublic);
  const publicPharmacists = tenant.pharmacists.filter((ph) => ph.isAppointed && ph.isPublic);
  const missingPtrPtc =
    settings.hospitalDisclosureEnabled
      ? await prisma.medicine.count({ where: { tenantId, archivedAt: null, isPublic: true, OR: [{ ptr: null }, { ptc: null }] } })
      : -1;

  const evaluators: Record<string, () => { done: boolean; detail?: string; action?: { label: string; href: string } }> = {
    pharmacy_name: () => ({ done: Boolean(p?.legalName), action: { label: "Edit profile", href: "/dashboard/settings" } }),
    licence_holder: () => ({ done: Boolean(p?.licenceHolderName || publicLicences.some((l) => l.holderName)), action: { label: "Edit profile", href: "/dashboard/settings" } }),
    licence_numbers: () => ({ done: publicLicences.length > 0, detail: `${publicLicences.length} public licence(s)`, action: { label: "Manage licences", href: "/dashboard/licences" } }),
    premises_address: () => ({
      done: Boolean(p?.addressLine1 && p.city && p.pincode) && publicLicences.every((l) => l.premisesAddress),
      action: { label: "Edit address", href: "/dashboard/settings" },
    }),
    pharmacist_name: () => ({ done: publicPharmacists.length > 0, action: { label: "Manage pharmacists", href: "/dashboard/pharmacists" } }),
    pharmacist_registration: () => ({
      done: publicPharmacists.length > 0 && publicPharmacists.every((ph) => ph.registrationNumber),
      action: { label: "Manage pharmacists", href: "/dashboard/pharmacists" },
    }),
    pharmacist_photo: () => {
      const ok = publicPharmacists.length > 0 && publicPharmacists.every((ph) => ph.photoUrl && ph.photoConsentAt);
      const noConsent = publicPharmacists.filter((ph) => ph.photoUrl && !ph.photoConsentAt).length;
      return { done: ok, detail: noConsent ? `${noConsent} photo(s) missing publication authorisation` : undefined, action: { label: "Upload photo", href: "/dashboard/pharmacists" } };
    },
    stock_publication_exists: () => ({ done: Boolean(last), action: { label: "Publish stock", href: "/dashboard/stock-publications" } }),
    stock_publication_current: () => ({
      done: freshness.state === "CURRENT" || freshness.state === "DUE_SOON",
      detail: freshness.state === "OVERDUE" ? "Weekly update overdue" : freshness.state === "DUE_SOON" ? "Due soon" : undefined,
      action: { label: "Publish stock", href: "/dashboard/stock-publications" },
    }),
    price_list_available: () => ({ done: tenant.priceLists.length > 0, action: { label: "Upload price list", href: "/dashboard/price-lists" } }),
    hospital_price_fields: () => ({
      done: settings.hospitalDisclosureEnabled && missingPtrPtc === 0,
      detail: !settings.hospitalDisclosureEnabled ? "Hospital disclosure mode is off" : missingPtrPtc > 0 ? `${missingPtrPtc} item(s) missing PTR/PTC` : undefined,
      action: { label: "Review medicines", href: "/dashboard/medicines" },
    }),
    website_published: () => ({ done: Boolean(tenant.website?.isPublished), action: { label: "Website settings", href: "/dashboard/website" } }),
    qr_generated: () => ({ done: Boolean(settings.qrGeneratedAt), action: { label: "Get QR code", href: "/dashboard/qr-code" } }),
    counter_display_confirmed: () => ({ done: Boolean(p?.counterDisplayConfirmedAt), action: { label: "Confirm", href: "/dashboard/compliance" } }),
  };

  const items: ReadinessItem[] = defs.map((d) => {
    const applicable = d.appliesTo.includes(tenant.type);
    const ev = evaluators[d.key]?.() ?? { done: false, detail: "Unknown checklist rule" };
    return { key: d.key, label: d.label, labelHi: d.labelHi, description: d.description, applicable, done: applicable && ev.done, detail: ev.detail, action: ev.action };
  });
  const applicableItems = items.filter((i) => i.applicable);
  const completed = applicableItems.filter((i) => i.done).length;
  return {
    percent: applicableItems.length ? Math.round((completed / applicableItems.length) * 100) : 0,
    completed,
    applicable: applicableItems.length,
    items,
    counterDisplayConfirmedAt: p?.counterDisplayConfirmedAt?.toISOString() ?? null,
  };
}

/** Profile completion (onboarding): how much of the pharmacy profile is filled in. */
export async function profileCompletion(tenantId: string) {
  const t = await prisma.tenant.findUniqueOrThrow({
    where: { id: tenantId },
    include: { profile: true, licences: { select: { id: true } }, pharmacists: { select: { id: true, photoUrl: true } }, website: true },
  });
  const p = t.profile;
  const checks = [
    p?.legalName, p?.licenceHolderName, p?.addressLine1, p?.city, p?.pincode, p?.phone, p?.logoUrl,
    Array.isArray(p?.openingHours) && (p.openingHours as unknown[]).length > 0,
    t.licences.length > 0, t.pharmacists.length > 0, t.pharmacists.some((x) => x.photoUrl), t.website?.heroHeading,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
