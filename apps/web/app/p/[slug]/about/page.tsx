import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { ContactActions, Gallery, Hours, LicenceRows, PharmacistCard } from "@/components/pharmacy/site/common";
import { StoreImage } from "@/components/pharmacy/site/shell-bits";
import { siteHref } from "@/components/pharmacy/site/model";
import { bodyWrap, PageHead, SiteShell, surface } from "@/components/pharmacy/site/shell";
import { DisclosureRows, H2, HoursTable } from "@/components/pharmacy/site/themes/classic";
import { getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "About the store", path: "/about" }) : {};
}

export default async function AboutPage({ params, searchParams }: Props) {
  const site = await loadSite((await params).slug, (await searchParams).theme);
  if (!site) notFound();
  const { p, m, t } = site;
  const prem = m.theme === "premium";
  const h2 = cn("mb-4 text-[var(--brand-2)]", prem ? "font-serif-premium text-3xl font-light" : m.theme === "modern" ? "text-xl font-extrabold text-slate-900" : "text-xl font-bold");
  return (
    <SiteShell m={m} current="/about">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.aboutStore, url: `${p.publicUrl}/about` }])} />
      <PageHead m={m} title={`${t.aboutStore}: ${m.name}`} sub={m.tagline ?? undefined} crumbs={[{ href: siteHref(m), label: t.home }, { href: "#", label: t.aboutNav }]} />
      <div className={cn(bodyWrap(m), "space-y-12", m.theme === "classic" && "space-y-16")} data-testid="about-page">
        <section className={cn("grid gap-8", m.coverUrl && "lg:grid-cols-[1.1fr_1fr]")}>
          {m.coverUrl && (
            <figure className={cn("overflow-hidden", prem ? "aspect-[4/5] lg:aspect-auto" : m.theme === "classic" ? "aspect-[3/2] rounded-md" : "aspect-[4/3] rounded-2xl")}>
              <StoreImage src={m.coverUrl} alt={m.name} priority sizes="(min-width: 1024px) 560px, 100vw" className="h-full w-full object-cover" />
            </figure>
          )}
          <div className="space-y-5">
            <p className={cn("whitespace-pre-line leading-relaxed text-slate-700", prem ? "font-serif-premium text-xl font-light text-[var(--brand-2)]" : m.theme === "classic" ? "text-[17px] leading-[1.7] text-[#3d4540]" : "text-base")}>{m.about ?? m.description}</p>
            {m.address && <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">{t.address}:</span> {m.address}</p>}
            <ContactActions m={m} variant={m.theme} />
            <div className={surface(m)}>
              <h2 className={cn("mb-3 font-semibold text-slate-900", m.theme === "classic" && "mb-0 text-lg text-site-ink")}>{t.openingHours}</h2>
              {m.theme === "classic" ? <HoursTable m={m} /> : <Hours m={m} />}
            </div>
          </div>
        </section>

        {m.gallery.length > 0 && (
          <section>
            <h2 className={m.theme === "classic" ? cn(H2, "mb-6") : h2}>{t.storePhotos}</h2>
            <Gallery m={m} variant={m.theme} />
          </section>
        )}

        {m.theme === "classic" ? (
          <section>
            <h2 className={H2}>{t.disclosureTitle}</h2>
            <DisclosureRows m={m} />
          </section>
        ) : (
        <section className="grid gap-8 lg:grid-cols-2">
          <div className={surface(m)}>
            <h2 className={h2}>{t.meetPharmacist}</h2>
            <PharmacistCard m={m} variant={m.theme} />
            <Link href={siteHref(m, "/pharmacists")} className="mt-4 inline-block text-sm font-medium text-[var(--brand)] underline underline-offset-2">{t.pharmacists} →</Link>
          </div>
          <div className={surface(m)}>
            <h2 className={h2}>{t.licences}</h2>
            <LicenceRows m={m} variant={m.theme} />
            <Link href={siteHref(m, "/licences")} className="mt-4 inline-block text-sm font-medium text-[var(--brand)] underline underline-offset-2">{t.licenceInfo} →</Link>
          </div>
        </section>
        )}
      </div>
    </SiteShell>
  );
}
