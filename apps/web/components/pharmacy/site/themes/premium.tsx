import { formatIST, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { cn, telHref } from "@/lib/utils";
import { availableCount, ContactActions, FaqList, Gallery, lastPublishedText, navLinks, ProductCard, SearchForm } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { MobileMenu } from "../nav-menu";
import { Logo, StoreImage } from "../shell-bits";
import { DisclosureRows, FooterBottom, FooterLinks, HoursTable } from "./classic";

export function PremiumHeader({ m, current }: { m: SiteModel; current: string }) {
  const links = navLinks(m, current);
  const overlay = current === "" && Boolean(m.coverUrl);
  const left = links.slice(0, 3);
  const right = links.slice(3);
  const linkCls = (active?: boolean) => cn("whitespace-nowrap text-[15px] font-medium transition-colors", overlay ? (active ? "text-white" : "text-white/75 hover:text-white") : active ? "text-[var(--brand)]" : "text-slate-600 hover:text-slate-900");
  return (
    <header className={cn("z-30 w-full", overlay ? "absolute inset-x-0 top-0 text-white" : "relative border-b border-[#E5DDCF] bg-[#F7F3EC] text-[var(--brand-2)]")}>
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-5">
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Main">{left.map((l) => <Link key={l.label} href={l.href} className={linkCls(l.active)} aria-current={l.active ? "page" : undefined}>{l.label}</Link>)}</nav>
        <span className="lg:hidden" />
        <Link href={siteHref(m)} className="flex min-w-0 flex-col items-center text-center">
          <span className="font-serif-premium truncate text-2xl leading-none sm:text-[1.7rem]">{m.name}</span>
          {m.city && <span className={cn("mt-1 text-[13px]", overlay ? "text-white/75" : "text-slate-600")}>{m.city}</span>}
        </Link>
        <div className="flex items-center justify-end gap-6">
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="More">{right.map((l) => <Link key={l.label} href={l.href} className={linkCls(l.active)} aria-current={l.active ? "page" : undefined}>{l.label}</Link>)}</nav>
          {!m.mock && <LangSwitch lang={m.lang} plain className={cn("hidden xl:inline-flex", overlay && "[&_button]:text-white/75 [&_button[aria-pressed=true]]:text-white")} />}
          <MobileMenu links={links} label={m.t.menu} tone={overlay ? "dark" : "light"} footer={!m.mock ? <LangSwitch lang={m.lang} plain /> : undefined} />
        </div>
      </div>
    </header>
  );
}

export function PremiumHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  return (
    <>
      <section className="relative isolate flex min-h-[70vh] items-end overflow-hidden bg-[var(--brand-2)] text-white sm:min-h-[76vh]">
        {m.coverUrl && (
          <StoreImage src={m.coverUrl} alt={m.isDemo ? `${m.name} (illustration)` : m.name} priority sizes="100vw" className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom" />
        )}
        {/* Legibility scrim for the white text on the photograph (functional, not decoration). */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/30 to-black/25" aria-hidden />
        <div className="mx-auto w-full max-w-7xl px-5 pb-12 pt-32 sm:pb-16">
          {m.tagline && <p className="text-[15px] text-white/80">{m.tagline}</p>}
          <h1 className="font-serif-premium mt-3 max-w-4xl text-balance text-[2.4rem] font-light leading-[1.06] sm:text-5xl lg:text-[3.6rem]">{m.heading}</h1>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{m.description}</p>
            <SearchForm m={m} variant="premium" id="hero-q" className="text-white [&_button]:border-white/70" big />
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/25 pt-5 text-sm">
            <span><span className="text-white/70">{t.publishedOn}: </span>{lastPublishedText(m)}</span>
            <Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-2 text-[15px] font-medium underline-offset-4 hover:underline">{t.viewMedicines}<ArrowRight className="size-4" /></Link>
            {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="inline-flex items-center gap-2 text-[15px] font-medium underline-offset-4 hover:underline"><Phone className="size-4" />{m.phone}</a>}
          </div>
        </div>
      </section>

      <div className="bg-[#F7F3EC]">
        <div className="mx-auto max-w-7xl px-5">
          <p className="pt-8 text-sm text-slate-600" data-testid="availability-notice">{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>

          <section className="grid gap-10 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div>
              <h2 className="font-serif-premium text-3xl font-light leading-snug text-[var(--brand-2)] sm:text-4xl">{t.aboutStore}</h2>
            </div>
            <div>
              <p className="whitespace-pre-line text-base leading-relaxed text-slate-700">{m.about ?? m.description}</p>
              {m.publication && (
                <p className="mt-6 border-t border-[#D9D1C3] pt-5 text-[15px] text-slate-700">
                  {t.publishedOn} {lastPublishedText(m)}. {t.availableOfTotal.replace("{a}", String(availableCount(m))).replace("{b}", String(m.publication.itemCount))}.
                </p>
              )}
            </div>
          </section>

          {m.gallery.length > 0 && (
            <section className="pb-16"><Gallery m={m} variant="classic" /></section>
          )}

          <section className="border-t border-[#D9D1C3] py-16">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif-premium text-4xl font-light text-[var(--brand-2)]">{t.availableMedicines}</h2>
              <Link href={siteHref(m, "/medicines")} className="inline-flex items-center gap-2 text-[15px] font-medium text-[var(--brand-2)] underline-offset-4 hover:underline">{t.viewAll}<ArrowRight className="size-4" /></Link>
            </div>
            {data.featured.length ? <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">{data.featured.slice(0, 8).map((x) => <ProductCard key={x.slug} m={m} item={x} variant="premium" />)}</div> : <p className="text-sm text-slate-600">{t.notPublishedYet}</p>}
            <p className="mt-8 text-xs text-slate-600">{PRESCRIPTION_NOTICE[m.lang]}</p>
          </section>

          {data.essentials.length > 0 && (
            <section className="border-t border-[#D9D1C3] py-16">
              <h2 className="font-serif-premium text-4xl font-light text-[var(--brand-2)]">{t.essentials}</h2>
              <p className="mt-2 text-sm text-slate-600">{t.essentialsSub}</p>
              <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">{data.essentials.slice(0, 4).map((x) => <ProductCard key={x.slug} m={m} item={x} variant="premium" />)}</div>
            </section>
          )}

          <section className="border-t border-[#D9D1C3] py-16">
            <h2 className="font-serif-premium text-3xl font-light text-[var(--brand-2)] sm:text-4xl">{t.disclosureTitle}</h2>
            <DisclosureRows m={m} />
          </section>

          <section className="grid gap-12 border-t border-[#D9D1C3] py-16 lg:grid-cols-2">
            <div>
              <h2 className="font-serif-premium text-3xl font-light text-[var(--brand-2)]">{t.openingHours}</h2>
              <HoursTable m={m} />
            </div>
            <div>
              <h2 className="font-serif-premium text-3xl font-light text-[var(--brand-2)]">{t.visitUs}</h2>
              {m.address && <p className="mt-6 text-base text-slate-700">{m.address}</p>}
              <div className="mt-6 text-[var(--brand-2)]"><ContactActions m={m} variant="premium" /></div>
            </div>
          </section>

          <section className="border-t border-[#D9D1C3] py-16">
            <h2 className="font-serif-premium mb-8 text-3xl font-light text-[var(--brand-2)]">{t.faqTitle}</h2>
            <FaqList m={m} variant="premium" />
          </section>
        </div>
      </div>
    </>
  );
}

export function PremiumFooter({ m }: { m: SiteModel }) {
  return (
    <footer className="bg-[var(--brand-2)] text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3"><Logo m={m} className="size-11 rounded-full" /><p className="font-serif-premium text-3xl text-white">{m.name}</p></div>
          {m.address && <p className="mt-4 max-w-sm text-sm">{m.address}</p>}
        </div>
        <FooterLinks m={m} className="[&_a]:text-sm" />
        <div className="space-y-3 text-xs leading-relaxed"><p>{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p><p>{NO_MEDICAL_ADVICE_NOTICE[m.lang]}</p></div>
      </div>
      <FooterBottom m={m} className="border-white/10 text-white/55" />
    </footer>
  );
}
