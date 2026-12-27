import { isThemeKey, type Freshness, type OpeningHours, type PublicLicence, type PublicMedicine, type PublicPharmacist, type PublicPharmacy, type PublicPublicationMeta, type ThemeKey } from "@pharmasetu/shared";
import type { Dict, Lang } from "@/lib/i18n";
import { safeColor, safeHttpsUrl } from "@/lib/utils";

/**
 * Everything a pharmacy theme needs, in one plain object. Themes are pure presentational components, so the
 * same code renders the live public site (server) and the personalised preview on the marketing site (client).
 */
export interface SiteModel {
  theme: ThemeKey;
  /** True when a visitor previews a design the pharmacy has not selected (?theme=…). */
  previewing: boolean;
  /** Inert mode for the marketing preview generator: links go nowhere, forms do not submit. */
  mock: boolean;
  slug: string;
  base: string;
  themeParam: string | null;
  name: string;
  tagline: string | null;
  heading: string;
  description: string;
  about: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  gallery: { url: string; caption: string | null }[];
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string;
  city: string | null;
  mapsUrl: string | null;
  hours: OpeningHours;
  licenceHolder: string | null;
  licences: PublicLicence[];
  pharmacists: PublicPharmacist[];
  publication: PublicPublicationMeta | null;
  freshness: Freshness;
  categories: { name: string; slug: string; count: number }[];
  isDemo: boolean;
  isHospital: boolean;
  priceListCount: number;
  primary: string;
  secondary: string;
  lang: Lang;
  t: Dict;
}

export interface HomeData {
  featured: PublicMedicine[];
  essentials: PublicMedicine[];
}

export function resolveTheme(p: Pick<PublicPharmacy, "website">, requested: string | string[] | undefined) {
  const r = Array.isArray(requested) ? requested[0] : requested;
  const own = isThemeKey(p.website.theme) ? p.website.theme : "classic";
  if (isThemeKey(r) && r !== own) return { theme: r, previewing: true };
  return { theme: own, previewing: false };
}

export function buildModel(p: PublicPharmacy, lang: Lang, t: Dict, requestedTheme?: string | string[]): SiteModel {
  const { theme, previewing } = resolveTheme(p, requestedTheme);
  const pr = p.profile;
  return {
    theme,
    previewing,
    mock: false,
    slug: p.slug,
    base: `/p/${p.slug}`,
    themeParam: previewing ? theme : null,
    name: p.name,
    tagline: (lang === "hi" ? p.website.taglineHi : p.website.tagline) || p.website.tagline || null,
    heading: (lang === "hi" ? p.website.heroHeadingHi : p.website.heroHeading) || p.name,
    description: (lang === "hi" ? p.website.heroDescriptionHi : p.website.heroDescription) || t.disclosureSub,
    about: (lang === "hi" ? pr.aboutHi || pr.about : pr.about) || null,
    logoUrl: pr.logoUrl,
    coverUrl: p.website.coverImageUrl,
    gallery: (p.website.gallery ?? []).map((g) => ({ url: g.url, caption: (lang === "hi" ? g.captionHi : g.caption) || g.caption })),
    phone: pr.phone,
    whatsapp: pr.whatsapp,
    email: pr.email,
    address: [pr.addressLine1, pr.addressLine2, pr.city, pr.state, pr.pincode].filter(Boolean).join(", "),
    city: pr.city,
    mapsUrl: safeHttpsUrl(pr.mapsUrl),
    hours: pr.openingHours,
    licenceHolder: pr.licenceHolderName,
    licences: p.licences,
    pharmacists: p.pharmacists,
    publication: p.publication,
    freshness: p.freshness,
    categories: p.categories,
    isDemo: p.isDemo,
    isHospital: p.type !== "RETAIL" || Boolean(p.publication?.hospitalDisclosure),
    priceListCount: p.priceListCount,
    primary: safeColor(p.website.primaryColor, "#0E5A52"),
    secondary: safeColor(p.website.secondaryColor, "#1F2D2A"),
    lang,
    t,
  };
}

/** Builds a site link that keeps a design preview (?theme=) while browsing. Inert in mock mode. */
export function siteHref(m: Pick<SiteModel, "base" | "themeParam" | "mock">, path = "", params: Record<string, string | undefined> = {}) {
  if (m.mock) return "#";
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) u.set(k, v);
  if (m.themeParam) u.set("theme", m.themeParam);
  const s = u.toString();
  return `${m.base}${path}${s ? `?${s}` : ""}`;
}

export function brandStyle(m: Pick<SiteModel, "primary" | "secondary">) {
  return { "--brand": m.primary, "--brand-2": m.secondary } as React.CSSProperties;
}
