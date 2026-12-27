import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { ProductDetail } from "@/components/pharmacy/site/product-detail";
import { SiteShell } from "@/components/pharmacy/site/shell";
import { getMedicine, getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";

type Props = { params: Promise<{ slug: string; medicineSlug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, medicineSlug } = await params;
  const [p, m] = await Promise.all([getPharmacy(slug), getMedicine(slug, medicineSlug)]);
  if (!p || !m) return { robots: { index: false } };
  return pharmacyMetadata(p, {
    title: m.item.brandName,
    path: `/medicines/${m.item.slug}`,
    description: `${m.item.brandName}${m.item.genericName ? ` (${m.item.genericName})` : ""} at ${p.name}: MRP and availability from the latest published stock update.`,
  });
}

export default async function MedicineDetail({ params, searchParams }: Props) {
  const { slug, medicineSlug } = await params;
  const sp = await searchParams;
  const [site, data] = await Promise.all([loadSite(slug, sp.theme), getMedicine(slug, medicineSlug)]);
  if (!site || !data) notFound();
  const { p, m, t } = site;
  return (
    <SiteShell m={m} current="/medicines">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: p.name, url: p.publicUrl },
          { name: t.medicines, url: `${p.publicUrl}/medicines` },
          { name: data.item.brandName, url: `${p.publicUrl}/medicines/${data.item.slug}` },
        ])}
      />
      <ProductDetail m={m} item={data.item} related={data.related} sameCategory={data.sameCategory ?? []} publication={data.publication} />
    </SiteShell>
  );
}
