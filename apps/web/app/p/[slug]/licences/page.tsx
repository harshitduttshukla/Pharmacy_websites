import { formatIST } from "@pharmasetu/shared";
import { BadgeCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { siteHref } from "@/components/pharmacy/site/model";
import { PageHead, SiteShell, surface } from "@/components/pharmacy/site/shell";
import { getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Drug licences", path: "/licences" }) : {};
}

export default async function LicencesPage({ params, searchParams }: Props) {
  const site = await loadSite((await params).slug, (await searchParams).theme);
  if (!site) notFound();
  const { p, m, t, lang } = site;
  return (
    <SiteShell m={m} current="/licences">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.licences, url: `${p.publicUrl}/licences` }])} />
      <PageHead m={m} title={t.licenceInfo} sub={p.profile.licenceHolderName ? `${t.licenceHolder}: ${p.profile.licenceHolderName}` : undefined} crumbs={[{ href: siteHref(m), label: t.home }, { href: "#", label: t.licences }]} />
      <div className={cn("mx-auto max-w-6xl space-y-4 px-4 py-8", m.theme === "premium" && "max-w-7xl px-5")}>
        {p.licences.map((l) => (
          <article key={l.licenceNumber} className={surface(m)} data-testid="licence-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">{l.licenceTypeLabel}</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-900">{l.licenceNumber}</p>
              </div>
              <BadgeCheck className="size-6 text-[var(--brand)]" aria-hidden />
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div><dt className="text-slate-600">{t.licenceHolder}</dt><dd className="font-medium">{l.holderName}</dd></div>
              {l.issuingAuthority && <div><dt className="text-slate-600">{t.issuingAuthority}</dt><dd className="font-medium">{l.issuingAuthority}</dd></div>}
              {l.issueDate && <div><dt className="text-slate-600">{t.issued}</dt><dd className="font-medium">{formatIST(l.issueDate, "date", lang)}</dd></div>}
              {l.validUntil && <div><dt className="text-slate-600">{t.validUntil}</dt><dd className="font-medium">{formatIST(l.validUntil, "date", lang)}</dd></div>}
              <div className="sm:col-span-2 lg:col-span-4"><dt className="text-slate-600">{t.premises}</dt><dd className="font-medium">{l.premisesAddress}</dd></div>
            </dl>
          </article>
        ))}
        {p.licences.length === 0 && <p className={surface(m)}>—</p>}
      </div>
    </SiteShell>
  );
}
