import "server-only";
import type { Paginated, PublicMedicine, PublicPharmacy, PublicPriceListDoc, PublicPublicationMeta } from "@pharmasetu/shared";
import type { Metadata } from "next";
import { cache } from "react";
import { buildModel } from "@/components/pharmacy/site/model";
import { getDict } from "./i18n-server";
import { serverGetOrNull } from "./server-api";

export const getPharmacy = cache((slug: string) => serverGetOrNull<PublicPharmacy>(`/api/public/pharmacies/${encodeURIComponent(slug)}`));

export type MedicineList = Paginated<PublicMedicine> & {
  facets: { manufacturers: string[]; dosageForms: string[] };
  publication: PublicPublicationMeta | null;
};

export function getMedicines(slug: string, params: Record<string, string | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  return serverGetOrNull<MedicineList>(`/api/public/pharmacies/${encodeURIComponent(slug)}/medicines?${qs.toString()}`);
}

export function getMedicine(slug: string, medicineSlug: string) {
  return serverGetOrNull<{ item: PublicMedicine; related: PublicMedicine[]; sameCategory?: PublicMedicine[]; publication: PublicPublicationMeta }>(
    `/api/public/pharmacies/${encodeURIComponent(slug)}/medicines/${encodeURIComponent(medicineSlug)}`,
  );
}

export function getPriceList(slug: string, params: Record<string, string | undefined>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  return serverGetOrNull<{ documents: PublicPriceListDoc[]; hospitalDisclosure: boolean; publication: PublicPublicationMeta | null; prices: Paginated<PublicMedicine> | null }>(
    `/api/public/pharmacies/${encodeURIComponent(slug)}/price-list?${qs.toString()}`,
  );
}

/** Shared metadata builder: canonical URL, OG tags, and noindex for demo / non-indexable sites. */
export function pharmacyMetadata(p: PublicPharmacy, opts: { title?: string; description?: string; path?: string } = {}): Metadata {
  const url = `${p.publicUrl}${opts.path ?? ""}`;
  const title = opts.title ? `${opts.title} — ${p.name}` : (p.website.seoTitle ?? `${p.name} — Licence, pharmacist & medicine stock`);
  const description =
    opts.description ?? p.website.seoDescription ?? `${p.name}, ${p.profile.city ?? ""}: drug licence details, registered pharmacist and the latest published medicine stock.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: p.indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: p.name,
      locale: "en_IN",
      images: p.website.coverImageUrl ? [{ url: p.website.coverImageUrl }] : p.profile.logoUrl ? [{ url: p.profile.logoUrl }] : undefined,
    },
  };
}

/** Loads a pharmacy and its theme model for a public page. `themeParam` is the optional ?theme= preview. */
export async function loadSite(slug: string, themeParam?: string | string[]) {
  const p = await getPharmacy(slug);
  if (!p) return null;
  const { lang, t } = await getDict();
  return { p, m: buildModel(p, lang, t, themeParam), lang, t };
}
