import { formatIST, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, BadgeCheck, CalendarCheck2, Clock, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { cn, telHref } from "@/lib/utils";
import { availableCount, ContactActions, FaqList, Gallery, Hours, lastPublishedText, LicenceRows, navLinks, PharmacistCard, ProductCard, SearchForm } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { MobileMenu } from "../nav-menu";
import { categoryTiles } from "../pack-shot";
import { Logo, StoreImage, todayHours } from "../shell-bits";

export function ClassicHeader({ m, current }: { m: SiteModel; current: string }) {
  const links = navLinks(m, current);
  const today = todayHours(m);
  return (
    <header className="relative z-30">
      <div className="bg-[var(--brand-2)] text-white/85">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between gap-3 px-4 text-xs">
          <p className="flex min-w-0 items-center gap-3 truncate">
            {m.city && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{m.city}</span>}
            {today && <span className="hidden items-center gap-1 sm:inline-flex"><Clock className="size-3.5" aria-hidden />{m.t.openNow}: {today}</span>}
          </p>
          <div className="flex shrink-0 items-center gap-3">
            {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="hidden items-center gap-1 font-medium text-white sm:inline-flex"><Phone className="size-3.5" aria-hidden />{m.phone}</a>}
            {!m.mock && <LangSwitch lang={m.lang} tone="dark" />}
          </div>
        </div>
      </div>
      <div className="bg-[#FBF8F2]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <Link href={siteHref(m)} className="flex min-w-0 items-center gap-3">
            <Logo m={m} className="size-12 rounded-xl" />
            <span className="min-w-0">
              <span className="block truncate font-display text-lg font-bold leading-tight text-[var(--brand-2)] sm:text-xl">{m.name}</span>
              {m.tagline && <span className="block truncate text-xs text-slate-600">{m.tagline}</span>}
            </span>
          </Link>
          <SearchForm m={m} variant="classic" id="hdr-q" className="hidden w-[26rem] lg:flex" />
          <MobileMenu links={links} label={m.t.home} footer={m.phone ? <a href={m.mock ? undefined : telHref(m.phone)} className="flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-3 font-semibold text-white"><Phone className="size-4" />{m.t.callNow}</a> : undefined} />
        </div>
      </div>
      <nav className="hidden border-y border-[#E6E0D4] bg-white lg:block" aria-label="Main">
        <div className="mx-auto flex max-w-6xl gap-1 px-4">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className={cn("border-b-2 px-4 py-3 text-sm font-semibold transition", l.active ? "border-[var(--brand)] text-[var(--brand)]" : "border-transparent text-slate-600 hover:text-slate-900")} aria-current={l.active ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

export function ClassicHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  return (
    <>
      <section className="bg-[#FBF8F2]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-10 pt-8 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:pb-14">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D8C6] bg-white px-3 py-1 text-xs font-semibold text-[var(--brand)]"><BadgeCheck className="size-3.5" aria-hidden />{t.welcome}</p>
            <h1 className="mt-4 font-display text-[2rem] font-bold leading-[1.1] text-[var(--brand-2)] sm:text-[2.6rem]">{m.heading}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700">{m.description}</p>
            <SearchForm m={m} variant="classic" id="hero-q" className="mt-6 max-w-xl" big />
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-2)] px-4 py-2.5 font-semibold text-white">{t.viewMedicines} <ArrowRight className="size-4" /></Link>
              {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-800"><Phone className="size-4" />{t.contactPharmacy}</a>}
            </div>
          </div>
          <div className="relative">
            {m.coverUrl ? (
              <StoreImage src={m.coverUrl} alt={m.name} priority sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3] h-auto w-full rounded-2xl border-[6px] border-white object-cover shadow-[0_24px_48px_-24px_rgba(31,45,42,.45)]" />
            ) : (
              <div className="aspect-[4/3] w-full rounded-2xl bg-[color-mix(in_srgb,var(--brand)_12%,white)]" />
            )}
            <div className="absolute -bottom-5 left-4 right-4 flex items-center gap-3 rounded-xl bg-white p-3 shadow-lg sm:left-auto sm:right-6 sm:w-72" data-testid="hero-published">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--brand)_12%,white)] text-[var(--brand)]"><CalendarCheck2 className="size-5" /></span>
              <span className="min-w-0 text-sm">
                <span className="block text-xs text-slate-600">{t.latestStock}</span>
                <span className="block truncate font-semibold text-slate-900">{lastPublishedText(m)}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E6E0D4] bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-[#EEE8DC] md:grid-cols-4 md:px-4">
          {[
            [t.licenceNumber, m.licences[0]?.licenceNumber ?? "—"],
            [t.appointedPharmacist, m.pharmacists[0]?.fullName ?? "—"],
            [t.availableMedicines, m.publication ? `${availableCount(m)} / ${m.publication.itemCount}` : "—"],
            [t.nextUpdateDue, m.freshness.nextDueAt ? formatIST(m.freshness.nextDueAt, "date", m.lang) : "—"],
          ].map(([k, v]) => (
            <div key={k} className="bg-white px-4 py-4 md:first:pl-0">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">{k}</dt>
              <dd className="mt-1 truncate text-sm font-semibold text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <p className="mt-8 rounded-lg border border-dashed border-[#D9CFBC] bg-[#FFFDF8] px-4 py-3 text-sm text-slate-700" data-testid="availability-notice">{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>

        {m.categories.length > 0 && (
          <section className="mt-12">
            <ClassicTitle title={t.browseCategories} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {categoryTiles(m.categories, 8).map((c) => (
                <Link key={c.slug} href={siteHref(m, "/medicines", { category: c.slug })} className="group overflow-hidden rounded-xl border border-[#E6E0D4] bg-white">
                  <div className="aspect-[16/10] overflow-hidden">
                    <StoreImage src={c.photo} alt="" sizes="(min-width: 640px) 25vw, 50vw" width={900} height={900} className={cn("h-full w-full object-cover transition duration-500 group-hover:scale-105", c.imgClass)} />
                  </div>
                  <p className="px-3 pb-3 pt-2 text-sm font-semibold leading-tight text-slate-900">{c.name}<span className="block text-xs font-normal text-slate-600">{c.count} {t.itemsListed}</span></p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12">
          <ClassicTitle title={t.availableMedicines} sub={`${t.lastPublished}: ${lastPublishedText(m, "date")}`} action={<Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)]">{t.viewAll}<ArrowRight className="size-4" /></Link>} />
          {data.featured.length ? <div className="grid gap-3 md:grid-cols-2">{data.featured.slice(0, 6).map((x) => <ProductCard key={x.slug} m={m} item={x} variant="classic" />)}</div> : <p className="rounded-xl border bg-white p-6 text-sm text-slate-600">{t.notPublishedYet}</p>}
          <p className="mt-3 text-xs text-slate-600">{PRESCRIPTION_NOTICE[m.lang]}</p>
        </section>

        {data.essentials.length > 0 && (
          <section className="mt-12">
            <ClassicTitle title={t.essentials} sub={t.essentialsSub} />
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{data.essentials.slice(0, 6).map((x) => <ProductCard key={x.slug} m={m} item={x} variant="classic" />)}</div>
          </section>
        )}

        <section className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6">
            <ClassicTitle title={t.storeIntro} />
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{m.about ?? m.description}</p>
            <div className="mt-6"><LicenceRows m={m} variant="classic" /></div>
            <Link href={siteHref(m, "/licences")} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)]">{t.licenceInfo}<ArrowRight className="size-4" /></Link>
          </div>
          <div className="rounded-2xl border border-[#E6E0D4] bg-[#FBF8F2] p-6">
            <ClassicTitle title={t.meetPharmacist} />
            <PharmacistCard m={m} variant="classic" />
          </div>
        </section>

        {m.gallery.length > 0 && (
          <section className="mt-14">
            <ClassicTitle title={t.storePhotos} />
            <Gallery m={m} variant="classic" />
          </section>
        )}

        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6">
            <ClassicTitle title={t.openingHours} />
            <Hours m={m} />
          </div>
          <div className="rounded-2xl bg-[var(--brand-2)] p-6 text-white">
            <h2 className="font-display text-xl font-bold">{t.visitUs}</h2>
            {m.address && <p className="mt-3 flex gap-2 text-sm text-white/85"><MapPin className="mt-0.5 size-4 shrink-0" />{m.address}</p>}
            <div className="mt-5"><ContactActions m={m} variant="classic" dark /></div>
          </div>
        </section>

        <section className="mt-14">
          <ClassicTitle title={t.faqTitle} />
          <FaqList m={m} variant="classic" />
        </section>
      </div>
    </>
  );
}

function ClassicTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-xl font-bold text-[var(--brand-2)] sm:text-2xl">{title}</h2>
        <span className="mt-2 block h-1 w-10 rounded-full bg-[var(--brand)]" aria-hidden />
        {sub && <p className="mt-2 text-sm text-slate-600">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function ClassicFooter({ m }: { m: SiteModel }) {
  const t = m.t;
  return (
    <footer className="mt-16 bg-[var(--brand-2)] text-white/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-3"><Logo m={m} className="size-10 rounded-lg" /><p className="font-display text-lg font-bold text-white">{m.name}</p></div>
          {m.address && <p className="mt-3 text-sm">{m.address}</p>}
          {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="mt-2 block text-sm text-white">{m.phone}</a>}
        </div>
        <FooterLinks m={m} />
        <div className="text-sm"><p className="mb-2 font-semibold text-white">{t.openingHours}</p><div className="[&_dd]:text-white/90 [&_dt]:text-white/60"><Hours m={m} /></div></div>
        <div className="space-y-3 text-xs leading-relaxed"><p>{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p><p>{NO_MEDICAL_ADVICE_NOTICE[m.lang]}</p></div>
      </div>
      <FooterBottom m={m} className="border-white/10 text-white/60" />
    </footer>
  );
}

export function FooterLinks({ m, className }: { m: SiteModel; className?: string }) {
  return (
    <ul className={cn("space-y-1.5 text-sm", className)}>
      {navLinks(m, "x").map((l) => <li key={l.href + l.label}><Link href={l.href} className="hover:underline">{l.label}</Link></li>)}
      <li><Link href={siteHref(m, "/privacy")} className="hover:underline">{m.t.privacy}</Link></li>
    </ul>
  );
}

export function FooterBottom({ m, className }: { m: SiteModel; className?: string }) {
  return (
    <div className={cn("border-t", className)}>
      <p className="mx-auto max-w-6xl px-4 py-4 text-xs">
        © {new Date().getFullYear()} {m.name}. {m.t.poweredBy} <Link href={m.mock ? "#" : "/"} className="underline">PharmaSetu</Link>. {m.t.scanInfo}
      </p>
    </div>
  );
}
