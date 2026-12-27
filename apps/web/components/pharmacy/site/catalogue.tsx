import { formatIST, MEDICINE_AVAILABILITY_NOTICE, PRESCRIPTION_NOTICE, type PublicMedicine, type PublicPublicationMeta } from "@pharmasetu/shared";
import { LayoutGrid, Search, Table2 } from "lucide-react";
import Link from "next/link";
import { AvailabilityBadge, Price, RxBadge } from "@/components/pharmacy/bits";
import { cn } from "@/lib/utils";
import { ProductCard, StockText } from "./common";
import type { SiteModel } from "./model";
import { siteHref } from "./model";
import { FilterDrawer } from "./nav-menu";
import { ProductImage } from "./pack-shot";

export interface CatalogueQuery {
  q?: string;
  category?: string;
  availability?: string;
  manufacturer?: string;
  dosageForm?: string;
  rx?: string;
  sort?: string;
  page?: string;
}

export interface CatalogueData {
  items: PublicMedicine[];
  total: number;
  page: number;
  totalPages: number;
  facets: { manufacturers: string[]; dosageForms: string[] };
  publication: PublicPublicationMeta | null;
}

const FILTER_KEYS = ["category", "availability", "manufacturer", "dosageForm", "rx"] as const;

/** Hospital pharmacies default to the dense table; every other design opens on product cards. */
export function defaultView(m: SiteModel) {
  return m.theme === "hospital" ? "table" : "cards";
}

export function Catalogue({ m, q, view, data }: { m: SiteModel; q: CatalogueQuery; view: "cards" | "table"; data: CatalogueData | null }) {
  const t = m.t;
  const href = (patch: Record<string, string | undefined>) => {
    const params: Record<string, string | undefined> = { ...q, view: view === defaultView(m) ? undefined : view, ...patch };
    if (params.sort === "name") params.sort = undefined;
    return siteHref(m, "/medicines", params);
  };
  const active = FILTER_KEYS.filter((k) => q[k]).length;
  const prem = m.theme === "premium";
  const cl = m.theme === "classic" || m.theme === "hospital";
  const hospital = Boolean(data?.publication?.hospitalDisclosure);
  const showQty = Boolean(data?.publication?.showStockQuantity);
  const published = data?.publication ? formatIST(data.publication.publishedAt, "datetime", m.lang) : null;

  const toolbar = (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", prem && "border-b border-[#D9D1C3] pb-4")}>
      <div>
        <h2 className="sr-only">{t.availableMedicines}</h2>
        <p className={cn("text-sm font-semibold text-slate-900", prem && "font-serif-premium text-lg font-normal", cl && "text-[15px] font-medium text-site-ink")} data-testid="result-count">
          {data?.total ?? 0} {t.results}
        </p>
        {published && <p className={cn("text-xs text-slate-600", cl && "text-[13px] text-site-muted")}>{t.publishedAvailability} · {t.lastPublished}: {published}</p>}
      </div>
      <div className="flex items-center gap-2">
        <FilterDrawer label={t.filterMedicines} close={t.closeFilters} count={active}>
          <FilterForm m={m} q={q} view={view} data={data} idPrefix="d" />
        </FilterDrawer>
        <div className={cn("inline-flex border bg-white p-0.5 text-sm", prem ? "rounded-none border-[#D9D1C3]" : m.theme === "modern" ? "rounded-md" : cl ? "rounded-md border-[#cfd5d0]" : "rounded-lg")} role="group" aria-label={`${t.cards} / ${t.table}`}>
          {(["cards", "table"] as const).map((v) => (
            <Link key={v} href={href({ view: v, page: undefined })} aria-current={view === v ? "page" : undefined} className={cn("inline-flex h-9 items-center gap-1.5 px-3", prem ? "rounded-none" : cl || m.theme === "modern" ? "rounded" : "rounded-md", view === v ? (cl ? "bg-site-soft font-medium text-site-ink" : "bg-[var(--brand)] text-white") : cl ? "text-site-muted hover:text-site-ink" : "text-slate-600 hover:bg-slate-50")} data-testid={`view-${v}`}>
              {v === "cards" ? <LayoutGrid className="size-4" aria-hidden /> : <Table2 className="size-4" aria-hidden />} {v === "cards" ? t.cards : t.table}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  const results = !data?.publication ? (
    <p className="mt-4 rounded-xl border bg-white p-6 text-sm text-slate-600">{t.notPublishedYet}</p>
  ) : data.items.length === 0 ? (
    <div className="mt-4 rounded-xl border bg-white p-6 text-sm text-slate-600">
      <p>{t.noResults}</p>
      <Link href={siteHref(m, "/medicines")} className="mt-2 inline-block font-medium text-[var(--brand)] underline underline-offset-2">{t.clear}</Link>
    </div>
  ) : view === "cards" ? (
    <div className={cn("mt-5 grid", {
      classic: "border-t border-site-line sm:grid-cols-2 sm:gap-4 sm:border-0 xl:grid-cols-3",
      modern: "grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4",
      premium: "grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4",
      hospital: "gap-2 md:grid-cols-2",
    }[m.theme])}>
      {data.items.map((it) => <ProductCard key={it.slug} m={m} item={it} variant={m.theme} />)}
    </div>
  ) : (
    <div className={cn("mt-5 overflow-x-auto bg-white", prem ? "border-y border-[#D9D1C3]" : m.theme === "hospital" || cl ? "rounded-md border" : "rounded-xl border", cl && "border-site-line")}>
      <table className="w-full min-w-[640px] text-sm" data-testid="public-medicine-table">
        <thead className={cn("text-left text-xs uppercase tracking-wide", cl ? "bg-site-soft text-[13px] normal-case tracking-normal text-site-muted [&_th]:font-medium" : "bg-slate-50 text-slate-600")}>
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
          {data.items.map((it) => (
            <tr key={it.slug} className="hover:bg-slate-50">
              <td className="px-3 py-2">
                <div className="flex items-center gap-3">
                  <div className="size-10 shrink-0 overflow-hidden rounded"><ProductImage m={it} /></div>
                  <div className="min-w-0">
                    <Link href={siteHref(m, `/medicines/${it.slug}`)} className="font-medium text-slate-900 hover:text-[var(--brand)]" data-testid="medicine-row-link">{it.brandName}</Link>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">{it.genericName}{it.strength && <span>· {it.strength}</span>}{it.prescriptionRequired && (cl ? <span className="text-[#9b3d2c]">· {t.rxRequired}</span> : <RxBadge t={t} />)}</div>
                  </div>
                </div>
              </td>
              <td className="px-3 py-2 text-slate-600">{it.manufacturer}</td>
              <td className="px-3 py-2 text-slate-600">{it.packSize ?? "—"}</td>
              <td className="px-3 py-2 text-right"><Price value={it.mrp} /></td>
              {!hospital && <td className="px-3 py-2 text-right"><Price value={it.sellingPrice} /></td>}
              {hospital && <td className="px-3 py-2 text-right"><Price value={"ptr" in it ? it.ptr : null} /></td>}
              {hospital && <td className="px-3 py-2 text-right"><Price value={"ptc" in it ? it.ptc : null} /></td>}
              {showQty && <td className="px-3 py-2 text-right tabular-nums">{it.stockQuantity ?? "—"}</td>}
              <td className="px-3 py-2">{cl ? <StockText value={it.availability} t={t} className="whitespace-nowrap" /> : <AvailabilityBadge value={it.availability} t={t} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const pager = data && data.totalPages > 1 && (
    <nav className="mt-8 flex items-center justify-between gap-3 text-sm" aria-label="Pagination" data-testid="catalogue-pagination">
      {data.page > 1 ? <Link className={cn("border bg-white px-4 py-2", prem ? "rounded-none" : cl ? "rounded-md border-[#cfd5d0]" : "rounded-lg")} href={href({ page: String(data.page - 1) })} rel="prev">← {t.prev}</Link> : <span />}
      <span className="text-slate-600">{t.page} {data.page} {t.of} {data.totalPages}</span>
      {data.page < data.totalPages ? <Link className={cn("border bg-white px-4 py-2", prem ? "rounded-none" : cl ? "rounded-md border-[#cfd5d0]" : "rounded-lg")} href={href({ page: String(data.page + 1) })} rel="next">{t.next} →</Link> : <span />}
    </nav>
  );

  const searchBar = (
    <form action={siteHref(m, "/medicines")} method="get" role="search" className="flex gap-2">
      {m.themeParam && <input type="hidden" name="theme" value={m.themeParam} />}
      {view !== defaultView(m) && <input type="hidden" name="view" value={view} />}
      {FILTER_KEYS.map((k) => q[k] && <input key={k} type="hidden" name={k} value={q[k]} />)}
      {q.sort && q.sort !== "name" && <input type="hidden" name="sort" value={q.sort} />}
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <label htmlFor="q" className="sr-only">{t.searchPlaceholder}</label>
        <input id="q" name="q" defaultValue={q.q} placeholder={t.searchPlaceholder} className={cn("h-12 w-full border bg-white pl-10 pr-3 text-sm outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_25%,transparent)]", prem ? "rounded-none border-[#CFC6B6]" : m.theme === "modern" ? "rounded-md border-[#cfd5d0]" : m.theme === "hospital" ? "rounded-md border-slate-300" : "rounded-md border-[#cfd5d0] text-base")} data-testid="public-search" />
      </div>
      <button className={cn("h-12 shrink-0 bg-[var(--brand)] px-5 text-sm font-semibold text-white", prem ? "rounded-none font-medium" : m.theme === "modern" ? "rounded-md" : m.theme === "hospital" ? "rounded-md" : "rounded-md text-[15px] font-medium hover:brightness-110")}>{t.search}</button>
    </form>
  );

  return (
    <div className={cn(!prem ? "wrap pb-14 pt-6" : "mx-auto max-w-7xl px-5 pb-10 pt-5")}>
      {m.theme === "modern" && m.categories.length > 0 && (
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" aria-label={t.category}>
          <Link href={href({ category: undefined, page: undefined })} className={cn("shrink-0 rounded-md px-3.5 py-2 text-sm font-medium ring-1", !q.category ? "bg-site-ink text-white ring-site-ink" : "bg-white text-[#3d4540] ring-site-line hover:ring-[#b9c1bb]")}>{t.all}</Link>
          {m.categories.map((c) => (
            <Link key={c.slug} href={href({ category: c.slug, page: undefined })} className={cn("shrink-0 rounded-md px-3.5 py-2 text-sm font-medium ring-1", q.category === c.slug ? "bg-site-ink text-white ring-site-ink" : "bg-white text-[#3d4540] ring-site-line hover:ring-[#b9c1bb]")}>{c.name}</Link>
          ))}
        </div>
      )}
      {searchBar}
      <p className={cn("mt-2 text-xs text-slate-600", cl && "text-[13px] text-site-muted")}>{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>

      {prem ? (
        <div className="mt-8">
          <div className="mb-6 hidden lg:block"><FilterForm m={m} q={q} view={view} data={data} idPrefix="s" inline /></div>
          {toolbar}
          {results}
          {pager}
        </div>
      ) : (
        <div className={cn("mt-6 grid gap-6", cl ? "mt-8 lg:grid-cols-[232px_1fr] lg:gap-10" : "lg:grid-cols-[250px_1fr]")}>
          <aside className="hidden lg:block" aria-label={t.filterMedicines}>
            <div className={cn("sticky", m.theme === "modern" ? "top-24 rounded-lg border border-site-line bg-white p-5" : "top-24 border-t border-site-line pt-4")}>
              <p className={cn("mb-3 text-sm font-semibold text-slate-900", cl && "mb-4 text-base font-semibold text-site-ink")}>{t.filterMedicines}</p>
              <FilterForm m={m} q={q} view={view} data={data} idPrefix="s" />
            </div>
          </aside>
          <div className="min-w-0">
            {toolbar}
            {results}
            {pager}
          </div>
        </div>
      )}
      <p className={cn("mt-8 text-xs text-slate-600", cl && "text-[13px] text-site-muted")}>{PRESCRIPTION_NOTICE[m.lang]}</p>
    </div>
  );
}

/** Filters as a plain GET form, so they work without JavaScript. Rendered in the sidebar and in the mobile drawer. */
function FilterForm({ m, q, view, data, idPrefix, inline }: { m: SiteModel; q: CatalogueQuery; view: string; data: CatalogueData | null; idPrefix: string; inline?: boolean }) {
  const t = m.t;
  const cl = m.theme === "classic" || m.theme === "hospital";
  const sel = cn("h-10 w-full border border-slate-300 bg-white px-2 text-sm text-slate-800", m.theme === "premium" ? "rounded-none border-[#CFC6B6] bg-transparent" : m.theme === "modern" ? "rounded-md" : cl ? "rounded-md border-[#cfd5d0] text-site-ink" : "rounded-lg");
  const label = cl ? "mb-1.5 block text-[13px] font-medium text-site-ink" : "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600";
  const id = (k: string) => `${idPrefix}-${k}`;
  return (
    <form action={siteHref(m, "/medicines")} method="get" className={cn(inline ? "grid grid-cols-6 items-end gap-3" : "space-y-4")} data-testid={`filters-${idPrefix}`}>
      {m.themeParam && <input type="hidden" name="theme" value={m.themeParam} />}
      {view !== defaultView(m) && <input type="hidden" name="view" value={view} />}
      {q.q && <input type="hidden" name="q" value={q.q} />}
      {m.theme === "modern" ? (
        q.category && <input type="hidden" name="category" value={q.category} />
      ) : (
        <div>
          <label htmlFor={id("cat")} className={label}>{t.category}</label>
          <select id={id("cat")} name="category" defaultValue={q.category ?? ""} className={sel}>
            <option value="">{t.all}</option>
            {m.categories.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({c.count})</option>)}
          </select>
        </div>
      )}
      <fieldset className={cn(inline && "col-span-1")}>
        <legend className={label}>{t.availability}</legend>
        {inline ? (
          <select id={id("av")} name="availability" defaultValue={q.availability ?? ""} className={sel} aria-label={t.availability}>
            <option value="">{t.all}</option>
            <option value="IN_STOCK">{t.inStock}</option>
            <option value="LOW_STOCK">{t.lowStock}</option>
            <option value="OUT_OF_STOCK">{t.outOfStock}</option>
          </select>
        ) : (
          <div className="space-y-1.5 text-sm">
            {([["", t.all], ["IN_STOCK", t.inStock], ["LOW_STOCK", t.lowStock], ["OUT_OF_STOCK", t.outOfStock]] as const).map(([v, l]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 text-slate-700">
                <input type="radio" name="availability" value={v} defaultChecked={(q.availability ?? "") === v} className="size-4 accent-[var(--brand)]" /> {l}
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <div>
        <label htmlFor={id("mf")} className={label}>{t.manufacturerFilter}</label>
        <select id={id("mf")} name="manufacturer" defaultValue={q.manufacturer ?? ""} className={sel}>
          <option value="">{t.all}</option>
          {data?.facets.manufacturers.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={id("df")} className={label}>{t.form}</label>
        <select id={id("df")} name="dosageForm" defaultValue={q.dosageForm ?? ""} className={sel}>
          <option value="">{t.all}</option>
          {data?.facets.dosageForms.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={id("rx")} className={label}>{t.rxRequired}</label>
        <select id={id("rx")} name="rx" defaultValue={q.rx ?? ""} className={sel}>
          <option value="">{t.allItems}</option>
          <option value="true">{t.rxOnly}</option>
          <option value="false">{t.otcOnly}</option>
        </select>
      </div>
      <div>
        <label htmlFor={id("sort")} className={label}>{t.sort}</label>
        <select id={id("sort")} name="sort" defaultValue={q.sort ?? "name"} className={sel}>
          <option value="name">{t.sortName}</option>
          <option value="price_asc">{t.sortPriceAsc}</option>
          <option value="price_desc">{t.sortPriceDesc}</option>
        </select>
      </div>
      <div className={cn("flex items-center gap-3", inline && "col-span-6 justify-end")}>
        <button className={cn("h-10 flex-1 bg-[var(--brand)] px-4 text-sm font-semibold text-white", inline && "flex-none", m.theme === "premium" ? "rounded-none" : m.theme === "modern" || cl ? "rounded-md font-medium" : "rounded-lg")} data-testid={`apply-filters-${idPrefix}`}>{t.applyFilters}</button>
        <Link href={siteHref(m, "/medicines")} className="text-sm text-slate-600 underline underline-offset-2 hover:text-slate-800">{t.clear}</Link>
      </div>
    </form>
  );
}
