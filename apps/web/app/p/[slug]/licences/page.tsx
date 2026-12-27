import { formatIST } from "@pharmasetu/shared";
import { BadgeCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { getDict } from "@/lib/i18n-server";
import { getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Drug licences", path: "/licences" }) : {};
}

export default async function LicencesPage({ params }: Props) {
  const { slug } = await params;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { lang, t } = await getDict();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.licences, url: `${p.publicUrl}/licences` }])} />
      <h1 className="text-2xl font-semibold text-[var(--brand-2)]">{t.licenceInfo}</h1>
      {p.profile.licenceHolderName && <p className="mt-1 text-slate-600">{t.licenceHolder}: <strong>{p.profile.licenceHolderName}</strong></p>}
      <div className="mt-6 space-y-4">
        {p.licences.map((l) => (
          <article key={l.licenceNumber} className="rounded-xl border bg-white p-5" data-testid="licence-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{l.licenceTypeLabel}</p>
                <p className="mt-1 font-mono text-xl font-semibold text-slate-900">{l.licenceNumber}</p>
              </div>
              <BadgeCheck className="brand-text size-6" aria-hidden />
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">{t.licenceHolder}</dt><dd className="font-medium">{l.holderName}</dd></div>
              {l.issuingAuthority && <div><dt className="text-slate-500">{t.issuingAuthority}</dt><dd className="font-medium">{l.issuingAuthority}</dd></div>}
              {l.issueDate && <div><dt className="text-slate-500">{t.issued}</dt><dd className="font-medium">{formatIST(l.issueDate, "date", lang)}</dd></div>}
              {l.validUntil && <div><dt className="text-slate-500">{t.validUntil}</dt><dd className="font-medium">{formatIST(l.validUntil, "date", lang)}</dd></div>}
              <div className="sm:col-span-2"><dt className="text-slate-500">{t.premises}</dt><dd className="font-medium">{l.premisesAddress}</dd></div>
            </dl>
          </article>
        ))}
        {p.licences.length === 0 && <p className="rounded-xl border bg-white p-6 text-sm text-slate-600">—</p>}
      </div>
    </div>
  );
}
