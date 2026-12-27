/**
 * Domain constants shared by the API and the web app.
 * Regulatory values here are *defaults*: the platform admin can override licence types and the
 * disclosure checklist at runtime (stored in the database), because government clarifications may change.
 */

export const TENANT_TYPES = ["RETAIL", "HOSPITAL", "INPATIENT"] as const;
export type TenantType = (typeof TENANT_TYPES)[number];

export const TENANT_TYPE_LABELS: Record<TenantType, { en: string; hi: string }> = {
  RETAIL: { en: "Retail medical store", hi: "खुदरा मेडिकल स्टोर" },
  HOSPITAL: { en: "Hospital pharmacy", hi: "अस्पताल फार्मेसी" },
  INPATIENT: { en: "Inpatient pharmacy", hi: "इनपेशेंट (भर्ती रोगी) फार्मेसी" },
};

/** Hospital & inpatient pharmacies get the PTR/PTC price disclosure mode by default. */
export const isHospitalType = (t: TenantType | string) => t === "HOSPITAL" || t === "INPATIENT";

export const TENANT_STATUSES = ["ONBOARDING", "ACTIVE", "SUSPENDED"] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];

export const AVAILABILITY = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"] as const;
export type Availability = (typeof AVAILABILITY)[number];

export const AVAILABILITY_LABELS: Record<Availability, { en: string; hi: string }> = {
  IN_STOCK: { en: "In stock", hi: "उपलब्ध" },
  LOW_STOCK: { en: "Low stock", hi: "सीमित स्टॉक" },
  OUT_OF_STOCK: { en: "Out of stock", hi: "स्टॉक में नहीं" },
};

export const ITEM_KINDS = ["MEDICINE", "DEVICE", "HEALTHCARE"] as const;

/** Public website designs. All four share the same data and disclosures; only presentation differs. */
export const THEME_KEYS = ["classic", "modern", "premium", "hospital"] as const;
export type ThemeKey = (typeof THEME_KEYS)[number];
export const THEME_LABELS: Record<ThemeKey, { en: string; hi: string }> = {
  classic: { en: "Classic Pharmacy", hi: "क्लासिक फार्मेसी" },
  modern: { en: "Modern Medical", hi: "मॉडर्न मेडिकल" },
  premium: { en: "Premium Healthcare", hi: "प्रीमियम हेल्थकेयर" },
  hospital: { en: "Hospital Pharmacy", hi: "हॉस्पिटल फार्मेसी" },
};
export function isThemeKey(v: unknown): v is ThemeKey {
  return typeof v === "string" && (THEME_KEYS as readonly string[]).includes(v);
}
export const MAX_GALLERY_IMAGES = 8;
export type ItemKind = (typeof ITEM_KINDS)[number];
export const ITEM_KIND_LABELS: Record<ItemKind, string> = {
  MEDICINE: "Medicine",
  DEVICE: "Medical device",
  HEALTHCARE: "Healthcare product",
};

export const DOSAGE_FORMS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Suspension",
  "Injection",
  "Ointment",
  "Cream",
  "Gel",
  "Drops",
  "Inhaler",
  "Powder",
  "Sachet",
  "Solution",
  "Spray",
  "Lotion",
  "Shampoo",
  "Soap",
  "Balm",
  "Oil",
  "Paste",
  "Lozenge",
  "Liquid",
  "Jelly",
  "Device",
  "Consumable",
  "Other",
] as const;

/** Default licence types. Form 20 / Form 21 are the common retail drug sale licences. */
export const DEFAULT_LICENCE_TYPES: { key: string; label: string; description: string }[] = [
  { key: "FORM_20", label: "Form 20", description: "Retail sale of drugs other than those in Schedules C, C1 and X" },
  { key: "FORM_21", label: "Form 21", description: "Retail sale of drugs specified in Schedules C and C1 (excluding X)" },
  { key: "FORM_20B", label: "Form 20B", description: "Wholesale of drugs other than Schedules C, C1 and X" },
  { key: "FORM_21B", label: "Form 21B", description: "Wholesale of drugs specified in Schedules C and C1" },
  { key: "FORM_20F", label: "Form 20F", description: "Retail sale of Schedule X drugs" },
  { key: "HOSPITAL", label: "Hospital pharmacy licence", description: "Licence covering a hospital / inpatient pharmacy" },
  { key: "OTHER", label: "Other", description: "Any other applicable licence" },
];

// ── Permissions ─────────────────────────────────────────────────────────────
export const PERMISSIONS = {
  "dashboard.view": "View the pharmacy dashboard",
  "medicines.read": "View medicines and inventory",
  "medicines.write": "Add, edit and archive medicines; adjust stock",
  "inventory.import": "Import and export inventory files",
  "stock.prepare": "Prepare and preview stock publications",
  "stock.publish": "Confirm and publish stock updates to the public website",
  "profile.manage": "Edit pharmacy profile, licences and pharmacists",
  "pricelists.manage": "Upload and manage manufacturer price lists",
  "website.manage": "Customise the public website and QR poster",
  "staff.manage": "Invite staff and manage their permissions",
  "settings.manage": "Change pharmacy settings and reminders",
  "subscription.view": "View subscription and plan",
  "activity.view": "View activity log",
} as const;
export type Permission = keyof typeof PERMISSIONS;
export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export const ROLE_KEYS = ["OWNER", "STAFF"] as const;
export type RoleKey = (typeof ROLE_KEYS)[number];

export const ROLE_PERMISSIONS: Record<RoleKey, Permission[]> = {
  OWNER: ALL_PERMISSIONS,
  STAFF: ["dashboard.view", "medicines.read", "medicines.write", "inventory.import", "stock.prepare", "activity.view"],
};

/** Permissions an owner may additionally grant to a staff member. */
export const GRANTABLE_STAFF_PERMISSIONS: Permission[] = ["stock.publish", "pricelists.manage"];

// ── Freshness defaults ──────────────────────────────────────────────────────
export const DEFAULT_PUBLISH_CYCLE_DAYS = 7;
export const DEFAULT_DUE_SOON_DAYS = 2;
export const DISPLAY_TIMEZONE = "Asia/Kolkata";

export const MEDICINE_AVAILABILITY_NOTICE = {
  en: "Medicine availability is based on the latest published stock update. Please contact the pharmacy to confirm current availability.",
  hi: "दवाओं की उपलब्धता नवीनतम प्रकाशित स्टॉक अपडेट पर आधारित है। कृपया वर्तमान उपलब्धता की पुष्टि के लिए फार्मेसी से संपर्क करें।",
};

export const PRESCRIPTION_NOTICE = {
  en: "Prescription required — this medicine is dispensed only against a valid prescription from a registered medical practitioner.",
  hi: "पर्चा आवश्यक — यह दवा केवल पंजीकृत चिकित्सक के वैध पर्चे पर ही दी जाती है।",
};

export const NO_MEDICAL_ADVICE_NOTICE = {
  en: "Information on this website is for stock disclosure only and is not medical advice. Consult a registered medical practitioner before taking any medicine.",
  hi: "इस वेबसाइट की जानकारी केवल स्टॉक प्रकटीकरण के लिए है, यह चिकित्सा सलाह नहीं है। कोई भी दवा लेने से पहले पंजीकृत चिकित्सक से परामर्श करें।",
};

export const DEMO_DATA_NOTICE = {
  en: "Demonstration website — all names, licence numbers, addresses, pharmacists, prices and stock shown here are fictional.",
  hi: "डेमो वेबसाइट — यहाँ दिखाए गए सभी नाम, लाइसेंस नंबर, पते, फार्मासिस्ट, मूल्य और स्टॉक काल्पनिक हैं।",
};

/** Official / reported references for the UP FSDA disclosure directive (shown with every regulatory claim). */
export const REGULATORY_SOURCES = [
  {
    label: "UP Government press release (24 Nov 2026)",
    url: "https://information.up.gov.in/admin/UploadDocument/OtherPress/compressed_3c9436ef-2fba-4503-9d72-81340ec9eba5.pdf",
    official: true,
  },
  {
    label: "Pharmabiz report",
    url: "https://www.pharmabiz.com/PrintArticle.aspx?aid=191210&sid=1",
    official: false,
  },
  {
    label: "Live Hindustan report (Hindi)",
    url: "https://www.livehindustan.com/uttar-pradesh/up-retail-medical-store-pharmacy-to-start-websites-with-stock-price-and-other-details-201791442541128.html",
    official: false,
  },
  {
    label: "NPPA Office Memorandum dated 04-02-2025 (paras 24 & 25)",
    url: "https://www.nppaipdms.gov.in/HIS/hisglobal/newassets/documents/guidelines/O.M.%20dt%2004-02-2025on%20para%2024%20and%2025.pdf",
    official: true,
  },
];
