import { formatIST, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, BadgeCheck, CalendarCheck2, Clock, MapPin, Phone, Search, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { cn, telHref } from "@/lib/utils";
import { availableCount, ContactActions, FaqList, Gallery, Hours, lastPublishedText, LicenceRows, navLinks, PharmacistCard, ProductCard, SearchForm } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { MobileMenu } from "../nav-menu";
import { CategoryIcon } from "../pack-shot";
import { Logo, StoreImage, todayHours } from "../shell-bits";
import { FooterBottom, FooterLinks } from "./classic";

export function ModernHeader({ m, current }: { m: SiteModel; current: string }) {
  const links = navLinks(m, current);
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link href={siteHref(m)} className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Logo m={m} className="size-10 rounded-full" />
          <span className="truncate text-[17px] font-extrabold tracking-tight text-slate-900">{m.name}</span>
        </Link>
        <SearchForm m={m} variant="modern" id="hdr-q" className="mx-auto hidden max-w-md flex-1 md:flex xl:hidden 2xl:flex" />
        <Link href={siteHref(m, "/medicines")} className="ml-auto hidden size-10 place-items-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 xl:grid 2xl:hidden" aria-label={m.t.search}><Search className="size-4" aria-hidden /></Link>
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className={cn("rounded-full px-3 py-2 text-sm font-semibold", l.active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")} aria-current={l.active ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {!m.mock && <LangSwitch lang={m.lang} className="hidden sm:inline-flex" />}
          <div className="xl:hidden"><MobileMenu links={links} label={m.t.home} footer={!m.mock ? <LangSwitch lang={m.lang} /> : undefined} /></div>
        </div>
      </div>
      {m.categories.length > 0 && current !== "/medicines" && (
        <div className="border-t border-slate-100">
          <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
            {m.categories.slice(0, 14).map((c) => (
              <Link key={c.slug} href={siteHref(m, "/medicines", { category: c.slug })} className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[color-mix(in_srgb,var(--brand)_14%,white)] hover:text-[var(--brand)]">{c.name}</Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export function ModernHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  const today = todayHours(m);
  return (
    <div className="mx-auto max-w-7xl px-4">
      <section className="mt-5 overflow-hidden rounded-[28px] bg-[color-mix(in_srgb,var(--brand)_9%,white)]">
        <div className="grid lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:py-14">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-[var(--brand)] shadow-sm"><span className="size-2 rounded-full bg-emerald-500" aria-hidden />{t.latestStock}: {lastPublishedText(m, "date")}</p>
            <h1 className="mt-5 text-[2.1rem] font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl">{m.heading}</h1>
            <p className="mt-4 max-w-lg text-base text-slate-600">{m.description}</p>
            <SearchForm m={m} variant="modern" id="hero-q" className="mt-7 max-w-lg rounded-full bg-white p-1.5 shadow-sm [&_input]:bg-white" big />
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">{t.viewMedicines}<ArrowRight className="size-4" /></Link>
              {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 ring-1 ring-slate-200"><Phone className="size-4" />{t.contactPharmacy}</a>}
            </div>
          </div>
          <div className="relative min-h-64 lg:min-h-full">
            {m.coverUrl && (
              <StoreImage src={m.coverUrl} alt={m.name} priority sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />
            )}
            <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2 sm:left-auto sm:w-96">
              {[
                [String(availableCount(m)), t.inStockNow],
                [String(m.publication?.itemCount ?? 0), t.itemsListed],
                [today ?? "—", t.hours],
              ].map(([v, k]) => (
                <div key={k} className="rounded-2xl bg-white/95 p-3 text-center shadow-sm backdrop-blur">
                  <p className="truncate text-base font-extrabold text-slate-900">{v}</p>
                  <p className="truncate text-[11px] font-medium text-slate-600">{k}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <p className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900" data-testid="availability-notice">{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>

      {m.categories.length > 0 && (
        <section className="mt-12">
          <ModernTitle title={t.browseCategories} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {m.categories.slice().sort((a, b) => b.count - a.count).slice(0, 12).map((c, i) => (
              <Link key={c.slug} href={siteHref(m, "/medicines", { category: c.slug })} className={cn("group relative flex aspect-[5/4] flex-col justify-between overflow-hidden rounded-3xl p-4 sm:aspect-square", ["bg-[#EAF4EF]", "bg-[#EAF0F8]", "bg-[#FBEFE6]", "bg-[#F1EDF8]", "bg-[#FBF4DF]", "bg-[#E8F4F3]"][i % 6])}>
                <span className="grid size-11 place-items-center rounded-2xl bg-white/80 text-[var(--brand)] shadow-sm transition group-hover:scale-110"><CategoryIcon slug={c.slug} className="size-5" /></span>
                <span>
                  <span className="block text-sm font-bold leading-tight text-slate-900">{c.name}</span>
                  <span className="mt-0.5 block text-xs font-semibold text-slate-600">{c.count} {t.itemsListed}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ProductRail m={m} title={t.availableMedicines} items={data.featured} sub={PRESCRIPTION_NOTICE[m.lang]} />
      {data.essentials.length > 0 && <ProductRail m={m} title={t.essentials} items={data.essentials} sub={t.essentialsSub} />}

      <section className="mt-14 grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <UserRound className="size-6 text-[var(--brand)]" aria-hidden />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900">{t.meetPharmacist}</h2>
          <div className="mt-4"><PharmacistCard m={m} variant="modern" /></div>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <ShieldCheck className="size-6 text-[var(--brand)]" aria-hidden />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900">{t.licenceInfo}</h2>
          <div className="mt-4"><LicenceRows m={m} variant="modern" /></div>
        </div>
        <div className="rounded-3xl bg-slate-900 p-6 text-white">
          <BadgeCheck className="size-6 text-emerald-300" aria-hidden />
          <h2 className="mt-3 text-lg font-extrabold">{t.storeIntro}</h2>
          <p className="mt-3 line-clamp-6 text-sm leading-relaxed text-white/80">{m.about ?? m.description}</p>
          <Link href={siteHref(m, "/about")} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-300">{t.aboutNav}<ArrowRight className="size-4" /></Link>
        </div>
      </section>

      {m.gallery.length > 0 && (
        <section className="mt-14">
          <ModernTitle title={t.storePhotos} />
          <Gallery m={m} variant="modern" />
        </section>
      )}

      <section className="mt-14 grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><Clock className="size-5 text-[var(--brand)]" />{t.openingHours}</h2>
          <div className="mt-4"><Hours m={m} /></div>
        </div>
        <div className="rounded-3xl bg-[color-mix(in_srgb,var(--brand)_9%,white)] p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><MapPin className="size-5 text-[var(--brand)]" />{t.visitUs}</h2>
          {m.address && <p className="mt-3 text-sm text-slate-700">{m.address}</p>}
          <div className="mt-5"><ContactActions m={m} variant="modern" /></div>
          {m.freshness.nextDueAt && <p className="mt-5 flex items-center gap-2 text-xs text-slate-600"><CalendarCheck2 className="size-4" />{t.nextUpdateDue}: {formatIST(m.freshness.nextDueAt, "date", m.lang)}</p>}
        </div>
      </section>

      <section className="mt-14">
        <ModernTitle title={t.faqTitle} />
        <FaqList m={m} variant="modern" />
      </section>
    </div>
  );
}

function ProductRail({ m, title, items, sub }: { m: SiteModel; title: string; items: HomeData["featured"]; sub?: string }) {
  return (
    <section className="mt-12">
      <ModernTitle title={title} sub={sub} action={<Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-800">{m.t.viewAll}<ArrowRight className="size-4" /></Link>} />
      {items.length ? (
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
          {items.slice(0, 10).map((x) => <div key={x.slug} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto"><ProductCard m={m} item={x} variant="modern" /></div>)}
        </div>
      ) : <p className="rounded-2xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">{m.t.notPublishedYet}</p>}
    </section>
  );
}

function ModernTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div><h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h2>{sub && <p className="mt-1 text-sm text-slate-600">{sub}</p>}</div>
      {action}
    </div>
  );
}

export function ModernFooter({ m }: { m: SiteModel }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5"><Logo m={m} className="size-10 rounded-full" /><p className="text-xl font-extrabold tracking-tight text-slate-900">{m.name}</p></div>
          {m.tagline && <p className="mt-2 text-sm">{m.tagline}</p>}
          {m.address && <p className="mt-3 text-sm">{m.address}</p>}
          <div className="mt-4"><ContactActions m={m} variant="modern" /></div>
        </div>
        <FooterLinks m={m} />
        <div className="space-y-3 text-xs leading-relaxed"><p>{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p><p>{NO_MEDICAL_ADVICE_NOTICE[m.lang]}</p></div>
      </div>
      <FooterBottom m={m} className="border-slate-200 text-slate-600" />
    </footer>
  );
}
