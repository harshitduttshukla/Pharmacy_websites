import { MEDICINE_AVAILABILITY_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { LayoutGrid, Search, Table2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge, MedicineCard, Price, RxBadge } from "@/components/pharmacy/bits";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { getDict } from "@/lib/i18n-server";
import { getMedicines, getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";

type SP = Record<string, string | string[] | undefined>;
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SP> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Medicine stock", path: "/medicines", description: `Latest published medicine stock of ${p.name}. Search by brand, generic name or manufacturer.` }) : {};
}

export default async function MedicinesPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { lang, t } = await getDict();
  const q = {
    q: one(sp.q),
    category: one(sp.category),
    availability: one(sp.availability),
    manufacturer: one(sp.manufacturer),
    dosageForm: one(sp.dosageForm),
    rx: one(sp.rx),
    kind: one(sp.kind),
    sort: one(sp.sort),
    page: one(sp.page),
    pageSize: "24",
  };
  const view = one(sp.view) === "table" ? "table" : "cards";
  const data = await getMedicines(slug, q);
  const hospital = Boolean(data?.publication?.hospitalDisclosure);
  const showQty = Boolean(data?.publication?.showStockQuantity);

  const qs = (patch: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...q, pageSize: undefined, view: view === "table" ? "table" : undefined, ...patch })) if (v) u.set(k, v);
    const s = u.toString();
    return `/p/${slug}/medicines${s ? `?${s}` : ""}`;
  };
  const selectCls = "h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-800";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.medicines, url: `${p.publicUrl}/medicines` }])} />
      <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href={`/p/${slug}`} className="hover:underline">{t.home}</Link> / <span className="text-slate-800">{t.medicines}</span>
      </nav>
      <h1 className="text-2xl font-semibold text-[var(--brand-2)]">{t.availableMedicines}</h1>
      <p className="mt-1 text-sm text-slate-600">{MEDICINE_AVAILABILITY_NOTICE[lang]}</p>

      <form className="mt-6 rounded-xl border bg-white p-4" role="search" aria-label={t.filters}>
        {view === "table" && <input type="hidden" name="view" value="table" />}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <label htmlFor="q" className="sr-only">{t.searchPlaceholder}</label>
            <input id="q" name="q" defaultValue={q.q} placeholder={t.searchPlaceholder} className="h-11 w-full rounded-lg border border-slate-300 pl-10 pr-3 text-sm" data-testid="public-search" />
          </div>
          <button className="brand-bg h-11 rounded-lg px-5 text-sm font-medium text-white">{t.search}</button>
        </div>
        {/* On phones show the two most-used filters; the rest appear on larger screens or when already in use. */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <label className="sr-only" htmlFor="f-cat">{t.category}</label>
          <select id="f-cat" name="category" defaultValue={q.category ?? ""} className={selectCls}>
            <option value="">{t.category}: {t.all}</option>
            {p.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-av">{t.availability}</label>
          <select id="f-av" name="availability" defaultValue={q.availability ?? ""} className={selectCls}>
            <option value="">{t.availability}: {t.all}</option>
            <option value="IN_STOCK">{t.inStock}</option>
            <option value="LOW_STOCK">{t.lowStock}</option>
            <option value="OUT_OF_STOCK">{t.outOfStock}</option>
          </select>
          <label className="sr-only" htmlFor="f-mf">{t.manufacturer}</label>
          <select id="f-mf" name="manufacturer" defaultValue={q.manufacturer ?? ""} className={cn(selectCls, !q.manufacturer && "max-sm:hidden")}>
            <option value="">{t.manufacturer}: {t.all}</option>
            {data?.facets.manufacturers.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-df">{t.form}</label>
          <select id="f-df" name="dosageForm" defaultValue={q.dosageForm ?? ""} className={cn(selectCls, !q.dosageForm && "max-sm:hidden")}>
            <option value="">{t.form}: {t.all}</option>
            {data?.facets.dosageForms.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
          <label className="sr-only" htmlFor="f-rx">{t.rxRequired}</label>
          <select id="f-rx" name="rx" defaultValue={q.rx ?? ""} className={cn(selectCls, !q.rx && "max-sm:hidden")}>
            <option value="">{t.allItems}</option>
            <option value="true">{t.rxOnly}</option>
            <option value="false">{t.otcOnly}</option>
          </select>
          <label className="sr-only" htmlFor="f-sort">{t.sort}</label>
          <select id="f-sort" name="sort" defaultValue={q.sort ?? "name"} className={cn(selectCls, (!q.sort || q.sort === "name") && "max-sm:hidden")}>
            <option value="name">{t.sortName}</option>
            <option value="price_asc">{t.sortPriceAsc}</option>
            <option value="price_desc">{t.sortPriceDesc}</option>
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Link href={`/p/${slug}/medicines`} className="text-sm text-slate-500 hover:underline">{t.clear}</Link>
          <button className="rounded-lg border px-3 py-1.5 text-sm font-medium">{t.filters}</button>
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-slate-600" data-testid="result-count">{data?.total ?? 0} {t.results}</p>
        <div className="inline-flex rounded-lg border bg-white p-0.5 text-sm">
          <Link href={qs({ view: undefined })} className={cn("inline-flex items-center gap-1 rounded-md px-2.5 py-1", view === "cards" && "brand-bg text-white")} aria-current={view === "cards"}>
            <LayoutGrid className="size-4" /> {t.cards}
          </Link>
          <Link href={qs({ view: "table" })} className={cn("inline-flex items-center gap-1 rounded-md px-2.5 py-1", view === "table" && "brand-bg text-white")} aria-current={view === "table"}>
            <Table2 className="size-4" /> {t.table}
          </Link>
        </div>
      </div>

      {!data?.publication ? (
        <p className="mt-4 rounded-xl border bg-white p-6 text-sm text-slate-600">{t.notPublishedYet}</p>
      ) : data.items.length === 0 ? (
        <p className="mt-4 rounded-xl border bg-white p-6 text-sm text-slate-600">{t.noResults}</p>
      ) : view === "cards" ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((m) => <MedicineCard key={m.slug} m={m} slug={slug} t={t} />)}
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-sm" data-testid="public-medicine-table">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2.5">{t.medicines}</th>
                <th className="px-3 py-2.5">{t.manufacturer}</th>
                <th className="px-3 py-2.5">{t.pack}</th>
                <th className="px-3 py-2.5 text-right">{t.mrp}</th>
                {!hospital && <th className="px-3 py-2.5 text-right">{t.sellingPrice}</th>}
                {hospital && <th className="px-3 py-2.5 text-right">{t.ptr}</th>}
                {hospital && <th className="px-3 py-2.5 text-right">{t.ptc}</th>}
                {showQty && <th className="px-3 py-2.5 text-right">{t.quantity}</th>}
                <th className="px-3 py-2.5">{t.availability}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.items.map((m) => (
                <tr key={m.slug} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5">
                    <Link href={`/p/${slug}/medicines/${m.slug}`} className="font-medium text-slate-900 hover:text-[var(--brand)]">{m.brandName}</Link>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">{m.genericName}{m.prescriptionRequired && <RxBadge t={t} />}</div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{m.manufacturer}</td>
                  <td className="px-3 py-2.5 text-slate-600">{[m.strength, m.packSize].filter(Boolean).join(" · ")}</td>
                  <td className="px-3 py-2.5 text-right"><Price value={m.mrp} /></td>
                  {!hospital && <td className="px-3 py-2.5 text-right"><Price value={m.sellingPrice} /></td>}
                  {hospital && <td className="px-3 py-2.5 text-right"><Price value={m.ptr} /></td>}
                  {hospital && <td className="px-3 py-2.5 text-right"><Price value={m.ptc} /></td>}
                  {showQty && <td className="px-3 py-2.5 text-right tabular-nums">{m.stockQuantity ?? "—"}</td>}
                  <td className="px-3 py-2.5"><AvailabilityBadge value={m.availability} t={t} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
          {data.page > 1 ? <Link className="rounded-lg border bg-white px-3 py-2" href={qs({ page: String(data.page - 1) })}>← {t.prev}</Link> : <span />}
          <span className="text-slate-600">{t.page} {data.page} {t.of} {data.totalPages}</span>
          {data.page < data.totalPages ? <Link className="rounded-lg border bg-white px-3 py-2" href={qs({ page: String(data.page + 1) })}>{t.next} →</Link> : <span />}
        </nav>
      )}
      <p className="mt-6 text-xs text-slate-500">{PRESCRIPTION_NOTICE[lang]}</p>
    </div>
  );
}
