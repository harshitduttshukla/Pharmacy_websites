import { z } from "zod";
import { ALL_PERMISSIONS, AVAILABILITY, DOSAGE_FORMS, ITEM_KINDS, TENANT_TYPES, THEME_KEYS } from "./constants.js";

/** Money: non-negative, max 2 decimals, max ₹99,999,999.99. Kept as a string to avoid float drift. */
export const moneyString = z
  .union([z.string(), z.number()])
  .transform((v) => (typeof v === "number" ? v.toString() : v.trim()))
  .refine((v) => /^\d{1,8}(\.\d{1,2})?$/.test(v), { message: "Enter a valid amount (up to 2 decimals)" });

export const optionalMoney = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v) => (v === null || v === undefined || (typeof v === "string" && v.trim() === "") ? null : String(v).trim()))
  .refine((v) => v === null || /^\d{1,8}(\.\d{1,2})?$/.test(v), { message: "Enter a valid amount (up to 2 decimals)" })
  // Zod 4: a piped union does not make an object key optional on its own; a missing key stays undefined (= "not provided").
  .optional();

const optionalText = (max = 200) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

const optionalDate = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((v) => (v === null || v === undefined || v === "" ? null : new Date(v)))
  .refine((v) => v === null || !Number.isNaN(v.getTime()), { message: "Invalid date" })
  .optional();

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const phoneRegex = /^[+0-9 ()-]{6,20}$/;
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #087F72");
const safeUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/[^\s<>"']+$/i.test(v), { message: "Must be an https:// link" })
  .optional()
  .nullable()
  .transform((v) => (v ? v : null));

// ── Auth ────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required").max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const passwordPolicy = z
  .string()
  .min(10, "At least 10 characters")
  .max(128)
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[0-9]/, "Include a number");

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordPolicy,
});

// ── Medicines ───────────────────────────────────────────────────────────────
export const medicineSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required").max(64).regex(/^[A-Za-z0-9._/-]+$/, "Letters, numbers, . _ / - only"),
  brandName: z.string().trim().min(2, "Brand name is required").max(160),
  genericName: optionalText(200),
  manufacturer: optionalText(160),
  categoryId: z.string().trim().optional().nullable().transform((v) => (v ? v : null)),
  kind: z.enum(ITEM_KINDS).default("MEDICINE"),
  strength: optionalText(80),
  dosageForm: z.enum(DOSAGE_FORMS).optional().nullable().transform((v) => v ?? null),
  packSize: optionalText(80),
  prescriptionRequired: z.boolean().default(false),
  mrp: moneyString,
  sellingPrice: optionalMoney,
  purchasePrice: optionalMoney,
  ptr: optionalMoney,
  ptc: optionalMoney,
  stockQuantity: z.coerce.number().int("Whole numbers only").min(0).max(10_000_000),
  lowStockThreshold: z.coerce.number().int().min(0).max(100_000).default(10),
  isPublic: z.boolean().default(true),
  batchNumber: optionalText(64),
  expiryDate: optionalDate,
});
export type MedicineInput = z.input<typeof medicineSchema>;
export type MedicineParsed = z.output<typeof medicineSchema>;

export const medicineUpdateSchema = medicineSchema.partial().extend({ stockNote: optionalText(300) });

export const stockAdjustSchema = z.object({
  mode: z.enum(["SET", "DELTA"]).default("SET"),
  quantity: z.coerce.number().int().min(-10_000_000).max(10_000_000),
  note: optionalText(300),
});

export const bulkMedicineSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("archive"), ids: z.array(z.string()).min(1).max(500) }),
  z.object({ action: z.literal("restore"), ids: z.array(z.string()).min(1).max(500) }),
  z.object({ action: z.literal("setPublic"), ids: z.array(z.string()).min(1).max(500), isPublic: z.boolean() }),
  z.object({
    action: z.literal("setCategory"),
    ids: z.array(z.string()).min(1).max(500),
    categoryId: z.string().nullable(),
  }),
  z.object({
    action: z.literal("setStock"),
    items: z.array(z.object({ id: z.string(), stockQuantity: z.coerce.number().int().min(0).max(10_000_000) })).min(1).max(500),
    note: optionalText(300),
  }),
]);

export const medicineListQuery = z.object({
  q: z.string().trim().max(100).optional(),
  categoryId: z.string().optional(),
  availability: z.enum(AVAILABILITY).optional(),
  manufacturer: z.string().max(160).optional(),
  dosageForm: z.string().max(40).optional(),
  rx: z.enum(["true", "false"]).optional(),
  kind: z.enum(ITEM_KINDS).optional(),
  status: z.enum(["active", "archived", "all"]).default("active"),
  expiring: z.enum(["true", "false"]).optional(),
  sort: z
    .enum(["brandName", "genericName", "manufacturer", "stockQuantity", "mrp", "updatedAt", "sku"])
    .default("brandName"),
  dir: z.enum(["asc", "desc"]).default("asc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(25),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  nameHi: optionalText(80),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

// ── Pharmacy profile ────────────────────────────────────────────────────────
export const openingHoursSchema = z
  .array(
    z.object({
      day: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]),
      open: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
      close: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
      closed: z.boolean().default(false),
    }),
  )
  .max(7);
export type OpeningHours = z.infer<typeof openingHoursSchema>;

export const profileSchema = z.object({
  legalName: z.string().trim().min(2, "Pharmacy name is required").max(160),
  licenceHolderName: z.string().trim().min(2, "Licence holder is required").max(160),
  addressLine1: z.string().trim().min(3, "Address is required").max(200),
  addressLine2: optionalText(200),
  city: z.string().trim().min(2).max(80),
  district: optionalText(80),
  state: z.string().trim().min(2).max(80).default("Uttar Pradesh"),
  pincode: z.string().trim().regex(/^\d{6}$/, "6-digit PIN code"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  email: z.string().trim().email().max(160).optional().nullable().or(z.literal("")).transform((v) => (v ? v : null)),
  whatsapp: z.string().trim().regex(phoneRegex).optional().nullable().or(z.literal("")).transform((v) => (v ? v : null)),
  mapsUrl: safeUrl,
  about: optionalText(2000),
  aboutHi: optionalText(2000),
  openingHours: openingHoursSchema.default([]),
});
export type ProfileInput = z.input<typeof profileSchema>;

export const licenceSchema = z.object({
  licenceType: z.string().trim().min(1).max(40),
  licenceNumber: z.string().trim().min(3, "Licence number is required").max(80),
  holderName: z.string().trim().min(2).max(160),
  issuingAuthority: optionalText(160),
  issueDate: optionalDate,
  validUntil: optionalDate,
  premisesAddress: z.string().trim().min(5, "Premises address is required").max(400),
  isPublic: z.boolean().default(true),
});
export type LicenceInput = z.input<typeof licenceSchema>;

export const pharmacistSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  registrationNumber: z.string().trim().min(3).max(60),
  stateCouncil: z.string().trim().min(2).max(120).default("Uttar Pradesh State Pharmacy Council"),
  qualification: optionalText(120),
  isAppointed: z.boolean().default(true),
  isPublic: z.boolean().default(true),
});
export type PharmacistInput = z.input<typeof pharmacistSchema>;

export const photoConsentSchema = z.object({
  consentGiven: z.boolean(),
  note: optionalText(500),
});

// ── Website / settings ──────────────────────────────────────────────────────
export const galleryCaptionSchema = z.object({ caption: optionalText(90), captionHi: optionalText(90) });
export const websiteSettingsSchema = z.object({
  primaryColor: hexColor.default("#087F72"),
  secondaryColor: hexColor.default("#123047"),
  heroHeading: optionalText(120),
  heroHeadingHi: optionalText(120),
  heroDescription: optionalText(400),
  heroDescriptionHi: optionalText(400),
  theme: z.enum(THEME_KEYS).default("classic"),
  tagline: optionalText(90),
  taglineHi: optionalText(90),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
  isPublished: z.boolean().default(false),
  allowIndexing: z.boolean().default(false),
});
export type WebsiteSettingsInput = z.input<typeof websiteSettingsSchema>;

export const tenantSettingsSchema = z.object({
  publishCycleDays: z.coerce.number().int().min(1).max(31).default(7),
  dueSoonDays: z.coerce.number().int().min(0).max(14).default(2),
  remindersEnabled: z.boolean().default(true),
  showStockQuantity: z.boolean().default(false),
  showSellingPrice: z.boolean().default(true),
  hospitalDisclosureEnabled: z.boolean().default(false),
  expiryAlertDays: z.coerce.number().int().min(7).max(365).default(90),
  licenceExpiryAlertDays: z.coerce.number().int().min(7).max(365).default(60),
});
export type TenantSettingsInput = z.input<typeof tenantSettingsSchema>;

export const staffInviteSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  canPublish: z.boolean().default(false),
  canManagePriceLists: z.boolean().default(false),
});

export const staffUpdateSchema = z.object({
  canPublish: z.boolean().optional(),
  canManagePriceLists: z.boolean().optional(),
  status: z.enum(["ACTIVE", "REVOKED"]).optional(),
});

export const priceListSchema = z.object({
  title: z.string().trim().min(2).max(160),
  manufacturer: optionalText(160),
  effectiveDate: optionalDate,
  isPublic: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .default(true),
});

export const publicationCreateSchema = z.object({
  confirm: z.literal(true, { message: "Publication must be explicitly confirmed" }),
  note: optionalText(300),
});

// ── Admin ───────────────────────────────────────────────────────────────────
export const tenantCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().toLowerCase().min(3).max(60).regex(slugRegex, "Lowercase letters, numbers and hyphens"),
  type: z.enum(TENANT_TYPES),
  city: z.string().trim().min(2).max(80).default("Lucknow"),
  ownerName: z.string().trim().min(2).max(120),
  ownerEmail: z.string().trim().toLowerCase().email(),
  ownerPassword: passwordPolicy,
  planKey: z.string().optional(),
  /** Website design to start with, e.g. the one chosen in a marketing-site preview. */
  theme: z.enum(THEME_KEYS).optional(),
  primaryColor: hexColor.optional(),
  /** Lead this pharmacy was created from; the lead is marked converted. */
  leadId: z.string().trim().max(40).optional(),
});

export const tenantUpdateSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  type: z.enum(TENANT_TYPES).optional(),
});

export const tenantSuspendSchema = z.object({ reason: z.string().trim().min(3).max(300) });

export const planSchema = z.object({
  key: z.string().trim().toUpperCase().min(2).max(40).regex(/^[A-Z0-9_]+$/),
  name: z.string().trim().min(2).max(80),
  description: optionalText(400),
  priceMonthlyInr: moneyString,
  priceYearlyInr: moneyString,
  maxMedicines: z.coerce.number().int().min(0).max(1_000_000),
  maxStaff: z.coerce.number().int().min(0).max(1000),
  maxBranches: z.coerce.number().int().min(1).max(1000),
  features: z.array(z.string().max(60)).max(30).default([]),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const subscriptionAssignSchema = z.object({
  tenantId: z.string(),
  planKey: z.string(),
  status: z.enum(["TRIAL", "ACTIVE", "GRACE", "EXPIRED", "CANCELLED"]).default("ACTIVE"),
  startsAt: optionalDate,
  endsAt: optionalDate,
  graceDays: z.coerce.number().int().min(0).max(90).default(15),
  notes: optionalText(300),
});

export const LEAD_SOURCES = ["contact", "callback", "demo", "preview"] as const;

export const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  email: z.string().trim().email().max(160).optional().nullable().or(z.literal("")).transform((v) => (v ? v : null)),
  pharmacyName: optionalText(160),
  city: optionalText(80),
  pharmacyType: z.enum(TENANT_TYPES).optional().nullable(),
  message: optionalText(1000),
  district: optionalText(80),
  preferredLanguage: z.enum(["en", "hi"]).optional().nullable(),
  source: z.enum(LEAD_SOURCES).default("contact"),
  /** Only non-sensitive context from the website preview generator. */
  details: z
    .object({
      storeName: optionalText(120),
      city: optionalText(80),
      theme: optionalText(40),
      color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().nullable(),
    })
    .optional()
    .nullable(),
  /** Visitors must explicitly agree to be contacted. */
  consent: z.literal(true, { message: "Please confirm that we may contact you" }),
  // honeypot: real users never fill this
  website: z.string().max(0).optional().or(z.literal("")),
});
export type LeadInput = z.input<typeof leadSchema>;

export const permissionKeySchema = z.enum(ALL_PERMISSIONS as [string, ...string[]]);
