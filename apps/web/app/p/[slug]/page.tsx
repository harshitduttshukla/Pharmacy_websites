import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd, pharmacyJsonLd } from "@/components/pharmacy/json-ld";
import { SiteHome, SiteShell } from "@/components/pharmacy/site/shell";
import { getMedicines, getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p) : { title: "Pharmacy not found", robots: { index: false } };
}

export default async function PharmacyHome({ params, searchParams }: Props) {
  const { slug } = await params;
  const site = await loadSite(slug, (await searchParams).theme);
  if (!site) notFound();
  const { p, m } = site;
  // Featured: in-stock medicines; essentials: everyday healthcare items. Both come from the latest publication.
  const [featured, essentials, devices] = await Promise.all([
    getMedicines(slug, { availability: m.isHospital ? undefined : "IN_STOCK", pageSize: m.theme === "hospital" ? "10" : "10", kind: m.isHospital ? undefined : "MEDICINE" }),
    m.isHospital ? Promise.resolve(null) : getMedicines(slug, { kind: "HEALTHCARE", availability: "IN_STOCK", pageSize: "8", sort: "price_desc" }),
    m.isHospital ? Promise.resolve(null) : getMedicines(slug, { kind: "DEVICE", availability: "IN_STOCK", pageSize: "4" }),
  ]);
  const ess = [...(essentials?.items ?? []).slice(0, 6), ...(devices?.items ?? []).slice(0, 4)];
  return (
    <SiteShell m={m} current="">
      <JsonLd data={pharmacyJsonLd(p)} />
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }])} />
      <SiteHome m={m} data={{ featured: featured?.items ?? [], essentials: ess }} />
    </SiteShell>
  );
}
