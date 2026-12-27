import { formatIST, ITEM_KIND_LABELS, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowLeft, Phone, Stethoscope } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge, MedicineCard, Price } from "@/components/pharmacy/bits";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { getDict } from "@/lib/i18n-server";
import { getMedicine, getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";
import { telHref } from "@/lib/utils";

type Props = { params: Promise<{ slug: string; medicineSlug: string }> };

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

export default async function MedicineDetail({ params }: Props) {
  const { slug, medicineSlug } = await params;
  const [p, data] = await Promise.all([getPharmacy(slug), getMedicine(slug, medicineSlug)]);
  if (!p || !data) notFound();
  const { lang, t } = await getDict();
  const m = data.item;
  const rows: [string, React.ReactNode][] = [
    [t.generic, m.genericName ?? "—"],
    [t.manufacturer, m.manufacturer ?? "—"],
    [t.category, m.category ?? "—"],
    [t.strength, m.strength ?? "—"],
    [t.form, m.dosageForm ?? "—"],
    [t.pack, m.packSize ?? "—"],
    [t.mrp, <Price key="mrp" value={m.mrp} className="font-semibold" />],
  ];
  if (m.sellingPrice) rows.push([t.sellingPrice, <Price key="sp" value={m.sellingPrice} />]);
  if ("ptr" in m) rows.push([t.ptr, <Price key="ptr" value={m.ptr} />]);
  if ("ptc" in m) rows.push([t.ptc, <Price key="ptc" value={m.ptc} />]);
  if (m.stockQuantity !== undefined && m.stockQuantity !== null) rows.push([t.quantity, m.stockQuantity]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: p.name, url: p.publicUrl },
          { name: t.medicines, url: `${p.publicUrl}/medicines` },
          { name: m.brandName, url: `${p.publicUrl}/medicines/${m.slug}` },
        ])}
      />
      <Link href={`/p/${slug}/medicines`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:underline">
        <ArrowLeft className="size-4" /> {t.backToMedicines}
      </Link>
      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <article className="rounded-xl border bg-white p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <AvailabilityBadge value={m.availability} t={t} />
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{m.kind === "DEVICE" ? t.device : ITEM_KIND_LABELS[m.kind]}</span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-slate-900" data-testid="medicine-title">{m.brandName}</h1>
          {m.genericName && <p className="text-slate-600">{m.genericName}</p>}
          {m.prescriptionRequired && (
            <div className="mt-4 flex gap-3 rounded-lg bg-rose-50 p-4 text-sm text-rose-900" role="note" data-testid="rx-notice">
              <Stethoscope className="mt-0.5 size-5 shrink-0" />
              <p><strong>{t.rxRequired}.</strong> {PRESCRIPTION_NOTICE[lang]}</p>
            </div>
          )}
          <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="border-b pb-2">
                <dt className="text-xs uppercase tracking-wide text-slate-500">{k}</dt>
                <dd className="mt-0.5 text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-slate-500">{t.lastPublished}: {formatIST(data.publication.publishedAt, "datetime", lang)}</p>
        </article>
        <aside className="space-y-4">
          <div className="rounded-xl border bg-white p-5 text-sm text-slate-700">
            <p>{MEDICINE_AVAILABILITY_NOTICE[lang]}</p>
            {p.profile.phone && (
              <a href={telHref(p.profile.phone)} className="brand-bg mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-medium text-white">
                <Phone className="size-4" /> {t.callNow} {p.profile.phone}
              </a>
            )}
          </div>
          <p className="rounded-xl border border-dashed bg-white p-4 text-xs text-slate-500">{NO_MEDICAL_ADVICE_NOTICE[lang]}</p>
        </aside>
      </div>
      {data.related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-semibold text-[var(--brand-2)]">{t.related}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.related.map((r) => <MedicineCard key={r.slug} m={r} slug={slug} t={t} />)}
          </div>
        </section>
      )}
    </div>
  );
}
