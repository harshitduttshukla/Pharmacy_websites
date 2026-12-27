import { formatINR, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { FaqList, lastPublishedText, StockText } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { StoreImage } from "../shell-bits";
import { BTN, ClassicContact, ClassicFooter, ClassicHeader, DisclosureRows, H2, HoursTable, LINK, SectionHead } from "./classic";

/*
 * Hospital design (V5). Same calm building blocks as Classic, arranged for an inpatient pharmacy: the price and
 * stock table comes first, because that is what patients' families and staff come to check.
 */
export function HospitalHeader({ m, current }: { m: SiteModel; current: string }) {
  return <ClassicHeader m={m} current={current} />;
}

export function HospitalHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  const rows = data.featured.slice(0, 10);
  const showPtc = rows.some((r) => "ptc" in r);
  const th = "px-4 py-3 text-left text-[13px] font-medium text-site-muted";
  return (
    <>
      <section className="border-b border-site-line">
        <div className="wrap grid gap-8 py-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:py-14">
          <div>
            <h1 className="text-balance text-[30px] font-semibold leading-[1.15] text-site-ink sm:text-[38px] lg:text-[44px]">{m.heading}</h1>
            <p className="mt-4 max-w-[36rem] text-base leading-relaxed text-[#3d4540] sm:text-[17px]">{m.description}</p>
            <form action={m.mock ? undefined : siteHref(m, "/medicines")} method="get" role="search" className="mt-7 flex max-w-[34rem] gap-2">
              {m.themeParam && <input type="hidden" name="theme" value={m.themeParam} />}
              <input type="hidden" name="view" value="table" />
              <label htmlFor="hero-q" className="sr-only">{t.searchPlaceholder}</label>
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-site-muted" aria-hidden />
                <input id="hero-q" name="q" placeholder={t.searchPlaceholder} className="h-12 w-full rounded-md border border-[#cfd5d0] bg-white pl-11 pr-3 text-base outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)]" />
              </div>
              <button className={cn(BTN, "h-12 shrink-0 bg-[var(--brand)] text-white hover:brightness-110")}>{t.search}</button>
            </form>
            <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              <Link href={siteHref(m, "/price-list")} className={LINK}>{t.hospitalPrices}<ArrowRight className="size-4" aria-hidden /></Link>
              <Link href={siteHref(m, "/medicines", { view: "table" })} className={LINK}>{t.allMedicines}<ArrowRight className="size-4" aria-hidden /></Link>
            </p>
          </div>
          {m.coverUrl && (
            <figure>
              <StoreImage src={m.coverUrl} alt={m.isDemo ? `${m.name} (illustration)` : m.name} priority sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[3/2] h-auto w-full rounded-md object-cover" />
              {m.isDemo && <figcaption className="mt-2 text-[13px] text-site-muted">{t.photosIllustrative}</figcaption>}
            </figure>
          )}
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <SectionHead
          title={t.availableMedicines}
          sub={`${t.fromStockList.replace("{date}", lastPublishedText(m))}`}
          subTestId="availability-notice"
          action={<Link href={siteHref(m, "/medicines", { view: "table" })} className={LINK}>{t.viewAll}<ArrowRight className="size-4" aria-hidden /></Link>}
        />
        {rows.length ? (
          <div className="overflow-x-auto rounded-md border border-site-line">
            <table className="w-full min-w-[680px] text-[15px]">
              <thead className="bg-site-soft">
                <tr>
                  <th className={th}>{t.medicines}</th>
                  <th className={th}>{t.manufacturer}</th>
                  <th className={cn(th, "text-right")}>{t.mrp}</th>
                  {showPtc && <th className={cn(th, "text-right")}>PTR</th>}
                  {showPtc && <th className={cn(th, "text-right")}>PTC</th>}
                  <th className={th}>{t.availability}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-site-line">
                {rows.map((r) => (
                  <tr key={r.slug} className="hover:bg-site-soft/60">
                    <td className="px-4 py-3">
                      <Link href={siteHref(m, `/medicines/${r.slug}`)} className="inline-block py-0.5 font-medium text-site-ink hover:text-[var(--brand)] hover:underline">{r.brandName}</Link>
                      <div className="text-[13px] text-site-muted">
                        {r.genericName}
                        {r.prescriptionRequired && <span className="text-[#9b3d2c]"> · {t.rxRequired}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#3d4540]">{r.manufacturer}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatINR(r.mrp)}</td>
                    {showPtc && <td className="px-4 py-3 text-right tabular-nums">{formatINR(r.ptr)}</td>}
                    {showPtc && <td className="px-4 py-3 text-right tabular-nums">{formatINR(r.ptc)}</td>}
                    <td className="px-4 py-3"><StockText value={r.availability} t={t} className="whitespace-nowrap" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="border-y border-site-line py-6 text-site-muted">{t.notPublishedYet}</p>
        )}
        <p className="mt-4 text-[13px] text-site-muted">{m.isHospital ? t.inpatientNote : PRESCRIPTION_NOTICE[m.lang]}</p>
      </section>

      {m.categories.length > 0 && (
        <section className="border-t border-site-line bg-site-soft">
          <div className="wrap py-12 lg:py-16">
            <SectionHead title={t.categoriesTitle} />
            <ul className="grid grid-cols-2 gap-x-5 border-t border-site-line sm:gap-x-8 lg:grid-cols-4">
              {m.categories.map((c) => (
                <li key={c.slug} className="border-b border-site-line">
                  <Link href={siteHref(m, "/medicines", { category: c.slug, view: "table" })} className="group flex items-baseline justify-between gap-3 py-3 text-sm sm:text-[15px]">
                    <span className="font-medium text-site-ink group-hover:text-[var(--brand)]">{c.name}</span>
                    <span className="tabular-nums text-site-muted">{c.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="border-t border-site-line">
        <div className="wrap py-12 lg:py-16">
          <h2 className={H2}>{t.disclosureTitle}</h2>
          <DisclosureRows m={m} />
        </div>
      </section>

      <section className="border-t border-site-line bg-site-soft">
        <div className="wrap grid gap-10 py-12 md:grid-cols-2 lg:gap-14 lg:py-16">
          <div>
            <h2 className={H2}>{t.openingHours}</h2>
            <HoursTable m={m} />
          </div>
          <div>
            <h2 className={H2}>{t.contact}</h2>
            {m.address && <p className="mt-5 text-base leading-relaxed text-[#3d4540]">{m.address}</p>}
            {m.phone && <p className="mt-3 font-medium">{m.phone}</p>}
            <ClassicContact m={m} className="mt-6" />
          </div>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <h2 className={H2}>{t.faqTitle}</h2>
          <FaqList m={m} variant="classic" />
        </div>
      </section>
    </>
  );
}

export function HospitalFooter({ m }: { m: SiteModel }) {
  return <ClassicFooter m={m} />;
}
