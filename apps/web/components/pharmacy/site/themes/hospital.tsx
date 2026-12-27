import { formatINR, formatIST, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, Building2, Clock, FileSpreadsheet, Phone } from "lucide-react";
import Link from "next/link";
import { AvailabilityBadge, RxBadge } from "@/components/pharmacy/bits";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { cn, telHref } from "@/lib/utils";
import { availableCount, ContactActions, FaqList, Gallery, Hours, lastPublishedText, LicenceRows, navLinks, PharmacistCard, SearchForm } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { MobileMenu } from "../nav-menu";
import { Logo, StoreImage, todayHours } from "../shell-bits";
import { FooterBottom, FooterLinks } from "./classic";

export function HospitalHeader({ m, current }: { m: SiteModel; current: string }) {
  const links = navLinks(m, current);
  return (
    <header className="relative z-30 border-b border-slate-200 bg-white">
      <div className="bg-[var(--brand)] text-white">
        <div className="mx-auto flex h-8 max-w-6xl items-center justify-between gap-3 px-4 text-xs">
          <p className="truncate font-medium">{m.tagline ?? m.name}</p>
          <div className="flex shrink-0 items-center gap-3">
            {todayHours(m) && <span className="hidden items-center gap-1 sm:inline-flex"><Clock className="size-3.5" aria-hidden />{todayHours(m)}</span>}
            {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="inline-flex items-center gap-1 font-semibold"><Phone className="size-3.5" aria-hidden />{m.phone}</a>}
          </div>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href={siteHref(m)} className="flex min-w-0 items-center gap-3">
          <Logo m={m} className="size-10 rounded-md" />
          <span className="min-w-0">
            <span className="block truncate text-base font-bold text-slate-900 sm:text-lg">{m.name}</span>
            <span className="block truncate text-[11px] font-semibold uppercase tracking-wider text-slate-600">{m.city ? `${m.t.licences} · ${m.t.pharmacists} · ${m.t.medicines}` : m.t.licences}</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className={cn("whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium xl:px-3", l.href.includes("/price-list") ? "bg-[var(--brand-2)] text-white" : l.active ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50")} aria-current={l.active ? "page" : undefined}>{l.label}</Link>
          ))}
          {!m.mock && <LangSwitch lang={m.lang} className="ml-2" />}
        </nav>
        <MobileMenu links={links} label={m.t.home} footer={!m.mock ? <LangSwitch lang={m.lang} /> : undefined} />
      </div>
    </header>
  );
}

export function HospitalHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  const rows = data.featured.slice(0, 10);
  const showPtc = rows.some((r) => "ptc" in r);
  return (
    <div className="bg-slate-50 pb-4">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[1.25fr_1fr] lg:py-10">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700"><Building2 className="size-3.5" aria-hidden />{t.priceDisclosure}</p>
            <h1 className="mt-3 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">{m.heading}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">{m.description}</p>
            <SearchForm m={m} variant="hospital" id="hero-q" className="mt-5 max-w-xl" />
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <Link href={siteHref(m, "/price-list")} className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-2)] px-4 py-2 font-semibold text-white"><FileSpreadsheet className="size-4" />{t.priceDisclosure}</Link>
              <Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 font-semibold text-slate-800">{t.viewMedicines}</Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-slate-200">
            {m.coverUrl && (
              <StoreImage src={m.coverUrl} alt={m.name} priority sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[16/7] h-auto w-full object-cover" />
            )}
            <dl className="grid grid-cols-2 divide-x divide-y divide-slate-200 text-sm">
              {[
                [t.lastPublished, lastPublishedText(m)],
                [t.nextUpdateDue, m.freshness.nextDueAt ? formatIST(m.freshness.nextDueAt, "date", m.lang) : "—"],
                [t.availableMedicines, m.publication ? `${availableCount(m)} / ${m.publication.itemCount}` : "—"],
                [t.licenceNumber, m.licences[0]?.licenceNumber ?? "—"],
              ].map(([k, v]) => (
                <div key={k} className="p-3"><dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">{k}</dt><dd className="mt-0.5 truncate font-semibold text-slate-900">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <p className="mt-6 rounded-md border-l-4 border-[var(--brand)] bg-white px-4 py-3 text-sm text-slate-700" data-testid="availability-notice">{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>

        <section className="mt-8 rounded-md border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <h2 className="text-base font-bold text-slate-900">{t.availableMedicines}</h2>
            <Link href={siteHref(m, "/medicines", { view: "table" })} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)]">{t.viewAll}<ArrowRight className="size-4" /></Link>
          </div>
          {rows.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-600">
                  <tr><th className="px-4 py-2">{t.medicines}</th><th className="px-4 py-2">{t.manufacturer}</th><th className="px-4 py-2 text-right">{t.mrp}</th>{showPtc && <th className="px-4 py-2 text-right">PTR</th>}{showPtc && <th className="px-4 py-2 text-right">PTC</th>}<th className="px-4 py-2">{t.availability}</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.slug}>
                      <td className="px-4 py-2.5"><Link href={siteHref(m, `/medicines/${r.slug}`)} className="font-medium text-slate-900 hover:text-[var(--brand)]">{r.brandName}</Link><div className="flex items-center gap-1 text-xs text-slate-600">{r.genericName}{r.prescriptionRequired && <RxBadge t={t} />}</div></td>
                      <td className="px-4 py-2.5 text-slate-600">{r.manufacturer}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{formatINR(r.mrp)}</td>
                      {showPtc && <td className="px-4 py-2.5 text-right tabular-nums">{formatINR(r.ptr)}</td>}
                      {showPtc && <td className="px-4 py-2.5 text-right tabular-nums">{formatINR(r.ptc)}</td>}
                      <td className="px-4 py-2.5"><AvailabilityBadge value={r.availability} t={t} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="p-6 text-sm text-slate-600">{t.notPublishedYet}</p>}
          <p className="border-t border-slate-100 px-4 py-3 text-xs text-slate-600">{m.isHospital ? t.inpatientNote : PRESCRIPTION_NOTICE[m.lang]}</p>
        </section>

        {m.categories.length > 0 && (
          <section className="mt-8 rounded-md border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-base font-bold text-slate-900">{t.categories}</h2>
            <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {m.categories.map((c) => (
                <li key={c.slug}><Link href={siteHref(m, "/medicines", { category: c.slug, view: "table" })} className="flex items-center justify-between border-b border-slate-100 py-2 text-sm hover:text-[var(--brand)]"><span>{c.name}</span><span className="tabular-nums text-slate-600">{c.count}</span></Link></li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-8 grid gap-4 lg:grid-cols-3">
          <div className="rounded-md border border-slate-200 bg-white p-4 lg:col-span-2"><h2 className="mb-3 text-base font-bold text-slate-900">{t.licenceInfo}</h2><LicenceRows m={m} variant="hospital" /></div>
          <div className="rounded-md border border-slate-200 bg-white p-4"><h2 className="mb-3 text-base font-bold text-slate-900">{t.appointedPharmacist}</h2><PharmacistCard m={m} variant="hospital" /></div>
        </section>

        <section className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-md border border-slate-200 bg-white p-4"><h2 className="mb-3 text-base font-bold text-slate-900">{t.openingHours}</h2><Hours m={m} /></div>
          <div className="rounded-md border border-slate-200 bg-white p-4"><h2 className="mb-3 text-base font-bold text-slate-900">{t.contact}</h2>{m.address && <p className="mb-3 text-sm text-slate-600">{m.address}</p>}<ContactActions m={m} variant="hospital" /></div>
        </section>

        {m.gallery.length > 0 && <section className="mt-8"><Gallery m={m} variant="hospital" /></section>}

        <section className="mt-8">
          <h2 className="mb-3 text-base font-bold text-slate-900">{t.faqTitle}</h2>
          <FaqList m={m} variant="hospital" />
        </section>
      </div>
    </div>
  );
}

export function HospitalFooter({ m }: { m: SiteModel }) {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div><p className="font-bold text-white">{m.name}</p>{m.address && <p className="mt-2 text-sm">{m.address}</p>}</div>
        <FooterLinks m={m} />
        <div className="space-y-3 text-xs leading-relaxed"><p>{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p><p>{NO_MEDICAL_ADVICE_NOTICE[m.lang]}</p></div>
      </div>
      <FooterBottom m={m} className="border-white/10 text-slate-400" />
    </footer>
  );
}
