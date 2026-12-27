import type { Availability, ItemKind, Permission, RoleKey, TenantStatus, TenantType, ThemeKey } from "./constants.js";
import type { Freshness } from "./freshness.js";
import type { OpeningHours } from "./schemas.js";

// ── Auth ────────────────────────────────────────────────────────────────────
export interface MembershipSummary {
  membershipId: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  tenantType: TenantType;
  tenantStatus: TenantStatus;
  role: RoleKey;
  permissions: Permission[];
}

export interface MeResponse {
  user: { id: string; email: string; name: string; isPlatformAdmin: boolean; isDemo: boolean };
  memberships: MembershipSummary[];
}

// ── Public (unauthenticated) payloads — only allowlisted fields ever appear here ──
export interface PublicLicence {
  licenceType: string;
  licenceTypeLabel: string;
  licenceNumber: string;
  holderName: string;
  issuingAuthority: string | null;
  issueDate: string | null;
  validUntil: string | null;
  premisesAddress: string;
}

export interface PublicPharmacist {
  fullName: string;
  registrationNumber: string;
  stateCouncil: string;
  qualification: string | null;
  photoUrl: string | null;
}

export interface PublicPublicationMeta {
  id: string;
  publishedAt: string;
  itemCount: number;
  inStockCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  hospitalDisclosure: boolean;
  showStockQuantity: boolean;
}

export interface PublicPharmacy {
  slug: string;
  name: string;
  type: TenantType;
  isDemo: boolean;
  publicUrl: string;
  indexable: boolean;
  profile: {
    licenceHolderName: string | null;
    addressLine1: string | null;
    addressLine2: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    pincode: string | null;
    phone: string | null;
    email: string | null;
    whatsapp: string | null;
    mapsUrl: string | null;
    about: string | null;
    aboutHi: string | null;
    openingHours: OpeningHours;
    logoUrl: string | null;
  };
  website: {
    primaryColor: string;
    secondaryColor: string;
    heroHeading: string | null;
    heroHeadingHi: string | null;
    heroDescription: string | null;
    heroDescriptionHi: string | null;
    coverImageUrl: string | null;
    theme: ThemeKey;
    tagline: string | null;
    taglineHi: string | null;
    gallery: GalleryImage[];
    seoTitle: string | null;
    seoDescription: string | null;
  };
  licences: PublicLicence[];
  pharmacists: PublicPharmacist[];
  publication: PublicPublicationMeta | null;
  freshness: Freshness;
  categories: { name: string; slug: string; count: number }[];
  priceListCount: number;
}

export interface PublicMedicine {
  slug: string;
  sku: string;
  brandName: string;
  genericName: string | null;
  manufacturer: string | null;
  category: string | null;
  categorySlug: string | null;
  kind: ItemKind;
  strength: string | null;
  dosageForm: string | null;
  packSize: string | null;
  prescriptionRequired: boolean;
  mrp: string;
  sellingPrice: string | null;
  /** Only present in hospital disclosure mode */
  ptr?: string | null;
  /** Only present in hospital disclosure mode */
  ptc?: string | null;
  /** Only present when the pharmacy opted to publish quantities */
  stockQuantity?: number | null;
  availability: Availability;
  imageUrl: string | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PublicPriceListDoc {
  id: string;
  title: string;
  manufacturer: string | null;
  effectiveDate: string | null;
  fileUrl: string;
  fileName: string;
  mimeType: string;
  uploadedAt: string;
}

// ── Dashboard ───────────────────────────────────────────────────────────────
export interface DashboardOverview {
  tenant: { id: string; name: string; slug: string; type: TenantType; status: TenantStatus; isDemo: boolean };
  counts: {
    totalMedicines: number;
    inStock: number;
    lowStock: number;
    outOfStock: number;
    expiringSoon: number;
    expired: number;
    archived: number;
  };
  freshness: Freshness;
  lastPublication: PublicPublicationMeta | null;
  draftChangesSinceLastPublication: number;
  profileCompletion: number;
  readiness: { percent: number; missing: string[] };
  websitePublished: boolean;
  publicUrl: string;
  recentActivity: ActivityEntry[];
  publicationHistory: { id: string; publishedAt: string; inStock: number; lowStock: number; outOfStock: number; items: number }[];
  categoryBreakdown: { name: string; count: number }[];
  subscription: { planName: string | null; status: string | null; endsAt: string | null } | null;
}

export interface ActivityEntry {
  id: string;
  action: string;
  entityType: string | null;
  entityId: string | null;
  summary: string;
  userName: string | null;
  createdAt: string;
  metadata?: unknown;
}

export interface ReadinessItem {
  key: string;
  label: string;
  labelHi: string | null;
  description: string | null;
  done: boolean;
  applicable: boolean;
  detail?: string;
  action?: { label: string; href: string };
}

export interface ReadinessReport {
  percent: number;
  completed: number;
  applicable: number;
  items: ReadinessItem[];
  counterDisplayConfirmedAt: string | null;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption: string | null;
  captionHi: string | null;
}
