import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { Catalogue, defaultView, type CatalogueQuery } from "@/components/pharmacy/site/catalogue";
import { siteHref } from "@/components/pharmacy/site/model";
import { PageHead, SiteShell } from "@/components/pharmacy/site/shell";
import { getMedicines, getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";

type SP = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Medicine stock", path: "/medicines", description: `Latest published medicine stock of ${p.name}. Search by brand, generic name or manufacturer.` }) : {};
}

export default async function MedicinesPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const site = await loadSite(slug, sp.theme);
  if (!site) notFound();
  const { p, m, t } = site;
  const q: CatalogueQuery = {
    q: one(sp.q),
    category: one(sp.category),
    availability: one(sp.availability),
    manufacturer: one(sp.manufacturer),
    dosageForm: one(sp.dosageForm),
    rx: one(sp.rx),
    sort: one(sp.sort),
    page: one(sp.page),
  };
  const v = one(sp.view);
  const view = v === "table" || v === "cards" ? v : defaultView(m);
  const data = await getMedicines(slug, { ...q, kind: one(sp.kind), pageSize: m.theme === "hospital" || view === "table" ? "30" : "24" });
  const cat = q.category ? m.categories.find((c) => c.slug === q.category)?.name : undefined;

  return (
    <SiteShell m={m} current="/medicines">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.medicines, url: `${p.publicUrl}/medicines` }])} />
      <PageHead
        m={m}
        title={cat ?? t.availableMedicines}
        crumbs={[{ href: siteHref(m), label: t.home }, { href: siteHref(m, "/medicines"), label: t.medicines }, ...(cat ? [{ href: "#", label: cat }] : [])]}
      />
      <Catalogue m={m} q={q} view={view} data={data} />
    </SiteShell>
  );
}
