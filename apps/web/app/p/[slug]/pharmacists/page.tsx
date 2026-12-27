import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { getDict } from "@/lib/i18n-server";
import { getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Registered pharmacists", path: "/pharmacists" }) : {};
}

export default async function PharmacistsPage({ params }: Props) {
  const { slug } = await params;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { t } = await getDict();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.pharmacists, url: `${p.publicUrl}/pharmacists` }])} />
      <h1 className="text-2xl font-semibold text-[var(--brand-2)]">{t.appointedPharmacist}</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {p.pharmacists.map((ph) => (
          <article key={ph.registrationNumber} className="flex gap-5 rounded-xl border bg-white p-5" data-testid="pharmacist-card">
            {ph.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ph.photoUrl} alt={ph.fullName} width={112} height={112} className="size-28 shrink-0 rounded-xl border object-cover" />
            ) : (
              <div className="grid size-28 shrink-0 place-items-center rounded-xl bg-slate-100 text-center text-xs text-slate-400">
                <span><UserRound className="mx-auto size-8" />{t.photoNotPublished}</span>
              </div>
            )}
            <div className="text-sm">
              <h2 className="text-lg font-semibold text-slate-900">{ph.fullName}</h2>
              <p className="mt-1 text-slate-600">{t.registrationNo}: <span className="font-mono font-medium text-slate-900">{ph.registrationNumber}</span></p>
              <p className="mt-1 text-slate-600">{t.council}: {ph.stateCouncil}</p>
              {ph.qualification && <p className="mt-1 text-slate-600">{t.qualification}: {ph.qualification}</p>}
            </div>
          </article>
        ))}
        {p.pharmacists.length === 0 && <p className="rounded-xl border bg-white p-6 text-sm text-slate-600">—</p>}
      </div>
    </div>
  );
}
