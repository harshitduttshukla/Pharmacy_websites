import { formatIST } from "@pharmasetu/shared";
import { Download, FileSpreadsheet, FileText, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge, Price } from "@/components/pharmacy/bits";
import { breadcrumbJsonLd, JsonLd } from "@/components/pharmacy/json-ld";
import { siteHref } from "@/components/pharmacy/site/model";
import { bodyWrap, PageHead, SiteShell, surface } from "@/components/pharmacy/site/shell";
import { getPharmacy, getPriceList, loadSite, pharmacyMetadata } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Price list", path: "/price-list" }) : {};
}

export default async function PriceListPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const site = await loadSite(slug, sp.theme);
  if (!site) notFound();
  const { p, m, t, lang } = site;
  const data = await getPriceList(slug, { q: sp.q, page: sp.page });
  if (!data) notFound();
  const link = (page: number) => siteHref(m, "/price-list", { q: sp.q, page: String(page) });
  const title = m.isHospital ? t.priceDisclosure : t.priceList;

  return (
    <SiteShell m={m} current="/price-list">
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }, { name: t.priceList, url: `${p.publicUrl}/price-list` }])} />
      <PageHead m={m} title={title} sub={data.hospitalDisclosure ? t.hospitalPricesIntro : undefined} crumbs={[{ href: siteHref(m), label: t.home }, { href: "#", label: title }]} />
      <div className={bodyWrap(m)}>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">{t.manufacturerPriceLists}</h2>
        {data.documents.length === 0 ? (
          <p className={cn("text-sm text-slate-600", surface(m))}>{t.noPriceLists}</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.documents.map((d) => (
              <li key={d.id} className={cn("flex min-w-0 items-center justify-between gap-3 border bg-white p-4", m.theme === "classic" ? "rounded-md border-site-line" : "rounded-xl")}>
                <div className="flex min-w-0 items-center gap-3">
                  {d.mimeType.includes("sheet") ? <FileSpreadsheet className="text-[var(--brand)] size-6 shrink-0" /> : <FileText className="text-[var(--brand)] size-6 shrink-0" />}
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{d.title}</p>
                    <p className="text-xs text-slate-600">{[d.manufacturer, d.effectiveDate && `${t.effective}: ${formatIST(d.effectiveDate, "date", lang)}`].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium">
                  <Download className="size-4" /> {t.download}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {data.hospitalDisclosure && data.prices && (
        <section className="mt-10" data-testid="hospital-price-section">
          <h2 className="text-lg font-semibold">{t.hospitalPrices}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {t.hospitalPricesIntro} {data.publication && <>({t.lastPublished}: {formatIST(data.publication.publishedAt, "datetime", lang)})</>}
          </p>
          <form className="mt-4 flex max-w-xl gap-2" role="search">
            {m.themeParam && <input type="hidden" name="theme" value={m.themeParam} />}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <label htmlFor="plq" className="sr-only">{t.searchPlaceholder}</label>
              <input id="plq" name="q" defaultValue={sp.q} placeholder={t.searchPlaceholder} className="h-10 w-full rounded-lg border border-slate-300 pl-10 pr-3 text-sm" />
            </div>
            <button className="rounded-lg bg-[var(--brand)] px-4 text-sm font-medium text-white">{t.search}</button>
          </form>
          <div className={cn("mt-4 overflow-x-auto border bg-white", m.theme === "classic" ? "rounded-md border-site-line" : "rounded-xl")}>
            <table className="w-full text-sm" data-testid="hospital-price-table">
              <thead className={cn("text-left text-xs uppercase tracking-wide", m.theme === "hospital" ? "bg-[var(--brand-2)] text-white" : "bg-slate-50 text-slate-600")}>
                <tr>
                  <th className="px-3 py-2.5">Brand</th>
                  <th className="px-3 py-2.5">{t.generic}</th>
                  <th className="px-3 py-2.5">{t.manufacturer}</th>
                  <th className="px-3 py-2.5">{t.pack}</th>
                  <th className="px-3 py-2.5 text-right">{t.ptr}</th>
                  <th className="px-3 py-2.5 text-right">{t.ptc}</th>
                  <th className="px-3 py-2.5 text-right">{t.mrp}</th>
                  <th className="px-3 py-2.5">{t.availability}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.prices.items.map((m) => (
                  <tr key={m.slug}>
                    <td className="px-3 py-2.5 font-medium text-slate-900">{m.brandName}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.genericName ?? "—"}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.manufacturer}</td>
                    <td className="px-3 py-2.5 text-slate-600">{m.packSize}</td>
                    <td className="px-3 py-2.5 text-right"><Price value={m.ptr} /></td>
                    <td className="px-3 py-2.5 text-right"><Price value={m.ptc} /></td>
                    <td className="px-3 py-2.5 text-right"><Price value={m.mrp} /></td>
                    <td className="px-3 py-2.5"><AvailabilityBadge value={m.availability} t={t} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.prices.totalPages > 1 && (
            <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
              {data.prices.page > 1 ? <Link className="rounded-lg border bg-white px-3 py-2" href={link(data.prices.page - 1)}>← {t.prev}</Link> : <span />}
              <span>{t.page} {data.prices.page} {t.of} {data.prices.totalPages}</span>
              {data.prices.page < data.prices.totalPages ? <Link className="rounded-lg border bg-white px-3 py-2" href={link(data.prices.page + 1)}>{t.next} →</Link> : <span />}
            </nav>
          )}
        </section>
      )}
      </div>
    </SiteShell>
  );
}
