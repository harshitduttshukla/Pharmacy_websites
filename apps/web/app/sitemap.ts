import type { MetadataRoute } from "next";
import { serverGet } from "@/lib/server-api";
import { SITE_URL } from "@/lib/utils";

// Built per request so newly indexable pharmacies appear without a rebuild.
export const dynamic = "force-dynamic";

const MARKETING = [
  "",
  "/features",
  "/how-it-works",
  "/website-designs",
  "/create-preview",
  "/pricing",
  "/solutions/retail-pharmacy",
  "/solutions/hospital-pharmacy",
  "/solutions/pharmacy-chains",
  "/regulatory",
  "/help",
  "/faq",
  "/demo",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
];
const PHARMACY_PAGES = ["", "/medicines", "/licences", "/pharmacists", "/price-list", "/contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = MARKETING.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: p === "" ? "weekly" : "monthly", priority: p === "" ? 1 : 0.6 }));
  try {
    // Only non-demo, published pharmacies that opted in to indexing. Dashboards/admin are never listed.
    const { items } = await serverGet<{ items: { slug: string; lastModified: string }[] }>("/api/public/sitemap");
    for (const t of items) {
      for (const p of PHARMACY_PAGES) entries.push({ url: `${SITE_URL}/p/${t.slug}${p}`, lastModified: new Date(t.lastModified), changeFrequency: "weekly", priority: p === "" ? 0.8 : 0.5 });
    }
  } catch {
    // API unavailable: still serve the marketing pages.
  }
  return entries;
}
