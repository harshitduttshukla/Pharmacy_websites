import { formatIST } from "@pharmasetu/shared";
import { BadgeCheck } from "lucide-react";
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
      <div className={cn(bodyWrap(m), "space-y-4", m.theme === "classic" && "space-y-8")}>
        {p.licences.map((l) => (
          <article key={l.licenceNumber} className={surface(m)} data-testid="licence-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={cn("text-xs font-semibold uppercase tracking-wide text-slate-600", m.theme === "classic" && "text-sm font-normal normal-case tracking-normal text-site-muted")}>{l.licenceTypeLabel}</p>
                <p className={cn("mt-1 text-xl font-semibold text-slate-900", m.theme === "classic" ? "tabular-nums text-site-ink" : "font-mono")}>{l.licenceNumber}</p>
              </div>
              {m.theme !== "classic" && <BadgeCheck className="size-6 text-[var(--brand)]" aria-hidden />}
            </div>
            <dl className={cn("mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4", m.theme === "classic" && "text-[15px] [&_dd]:text-site-ink [&_dt]:text-site-muted")}>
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
