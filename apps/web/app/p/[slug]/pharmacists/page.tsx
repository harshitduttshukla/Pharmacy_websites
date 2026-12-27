import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { siteHref } from "@/components/pharmacy/site/model";
import { bodyWrap, PageHead, SiteShell, surface } from "@/components/pharmacy/site/shell";
import { getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Registered pharmacists", path: "/pharmacists" }) : {};
}

export default async function PharmacistsPage({ params, searchParams }: Props) {
  const site = await loadSite((await params).slug, (await searchParams).theme);
  if (!site) notFound();
  const { p, m, t } = site;
  return (
    <SiteShell m={m} current="/pharmacists">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.pharmacists, url: `${p.publicUrl}/pharmacists` }])} />
      <PageHead m={m} title={t.appointedPharmacist} crumbs={[{ href: siteHref(m), label: t.home }, { href: "#", label: t.pharmacists }]} />
      <div className={cn(bodyWrap(m), "grid gap-4 md:grid-cols-2", m.theme === "classic" && "gap-8")}>
        {p.pharmacists.map((ph) => (
          <article key={ph.registrationNumber} className={cn("flex gap-5", surface(m))} data-testid="pharmacist-card">
            {ph.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ph.photoUrl} alt={ph.fullName} width={112} height={112} className={cn("size-28 shrink-0 border object-cover", m.theme === "classic" ? "rounded-md border-site-line bg-site-soft" : "rounded-xl")} />
            ) : (
              <div className="grid size-28 shrink-0 place-items-center rounded-xl bg-slate-100 text-center text-xs text-slate-400">
                <span><UserRound className="mx-auto size-8" />{t.photoNotPublished}</span>
              </div>
            )}
            <div className="text-sm">
              {p.isDemo && m.theme !== "classic" && <p className="mb-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">{t.demoProfile}</p>}
              <h2 className={cn("text-lg font-semibold text-slate-900", m.theme === "premium" && "font-serif-premium text-2xl font-normal")}>{ph.fullName}</h2>
              <p className="mt-1 text-slate-600">{t.registrationNo}: <span className={cn("font-medium text-slate-900", m.theme !== "classic" && "font-mono")}>{ph.registrationNumber}</span></p>
              <p className="mt-1 text-slate-600">{t.council}: {ph.stateCouncil}</p>
              {ph.qualification && <p className="mt-1 text-slate-600">{t.qualification}: {ph.qualification}</p>}
              {p.isDemo && <p className="mt-2 text-xs text-slate-600">{m.theme === "classic" && `${t.demoProfile}. `}{t.illustrationNoteAvatar}</p>}
            </div>
          </article>
        ))}
        {p.pharmacists.length === 0 && <p className={surface(m)}>—</p>}
      </div>
    </SiteShell>
  );
}
