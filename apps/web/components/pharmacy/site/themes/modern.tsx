import { formatIST, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { cn } from "@/lib/utils";
import { availableCount, ContactActions, FaqList, Gallery, lastPublishedText, navLinks, ProductCard, SearchForm } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { MobileMenu } from "../nav-menu";
import { Logo, StoreImage } from "../shell-bits";
import { ClassicContact, DisclosureRows, FooterBottom, FooterLinks, HoursTable, LINK } from "./classic";

export function ModernHeader({ m, current }: { m: SiteModel; current: string }) {
  const links = navLinks(m, current);
  return (
    <header className="sticky top-0 z-30 border-b border-site-line bg-white">
      <div className="wrap flex h-16 items-center gap-4">
        <Link href={siteHref(m)} className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Logo m={m} className="size-9 rounded-md" />
          <span className="truncate text-[17px] font-semibold text-site-ink">{m.name}</span>
        </Link>
        <SearchForm m={m} variant="modern" id="hdr-q" className="mx-auto hidden max-w-md flex-1 md:flex xl:hidden 2xl:flex" />
        <Link href={siteHref(m, "/medicines")} className="ml-auto hidden size-10 place-items-center rounded-md border border-site-line text-site-ink hover:bg-site-soft xl:grid 2xl:hidden" aria-label={m.t.search}><Search className="size-4" aria-hidden /></Link>
        <nav className="hidden items-center xl:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} href={l.href} className={cn("px-3 py-2 text-[15px] font-medium transition-colors", l.active ? "text-[var(--brand)]" : "text-[#3d4540] hover:text-site-ink")} aria-current={l.active ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {!m.mock && <LangSwitch lang={m.lang} plain className="hidden sm:inline-flex" />}
          <div className="xl:hidden"><MobileMenu links={links} label={m.t.menu} footer={!m.mock ? <LangSwitch lang={m.lang} plain /> : undefined} /></div>
        </div>
      </div>
    </header>
  );
}

export function ModernHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  return (
    <div className="wrap">
      <section className="mt-5 overflow-hidden rounded-lg bg-site-soft">
        <div className="grid lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:py-14">
            <h1 className="text-balance text-[32px] font-semibold leading-[1.12] text-site-ink sm:text-[44px]">{m.heading}</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#3d4540] sm:text-[17px]">{m.description}</p>
            <SearchForm m={m} variant="modern" id="hero-q" className="mt-7 max-w-lg" big />
            <p className="mt-4 text-sm text-site-muted">
              {t.publishedOn}: <span className="font-medium text-site-ink">{lastPublishedText(m)}</span>
              {m.publication && <span className="block">{t.availableOfTotal.replace("{a}", String(availableCount(m))).replace("{b}", String(m.publication.itemCount))}</span>}
            </p>
          </div>
          <div className="relative min-h-64 lg:min-h-full">
            {m.coverUrl && <StoreImage src={m.coverUrl} alt={m.isDemo ? `${m.name} (illustration)` : m.name} priority sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />}
          </div>
        </div>
      </section>

      <p className="mt-5 text-[13px] text-site-muted" data-testid="availability-notice">{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>

      {m.categories.length > 0 && (
        <section className="mt-12">
          <ModernTitle title={t.categoriesTitle} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {m.categories.slice().sort((a, b) => b.count - a.count).slice(0, 12).map((c) => (
              <Link key={c.slug} href={siteHref(m, "/medicines", { category: c.slug })} className="group rounded-lg border border-site-line bg-white p-4 transition-colors hover:border-[#b9c1bb]">
                <span className="block text-[15px] font-medium leading-snug text-site-ink group-hover:text-[var(--brand)]">{c.name}</span>
                <span className="mt-1 block text-[13px] text-site-muted">{c.count} {t.itemsListed}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <ProductRail m={m} title={t.inStockThisWeek} items={data.featured} sub={PRESCRIPTION_NOTICE[m.lang]} />
      {data.essentials.length > 0 && <ProductRail m={m} title={t.essentials} items={data.essentials} sub={t.essentialsSub} />}

      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
        <div>
          <ModernTitle title={t.aboutStore} />
          <p className="whitespace-pre-line text-base leading-[1.7] text-[#3d4540]">{m.about ?? m.description}</p>
          <Link href={siteHref(m, "/about")} className={cn(LINK, "mt-4")}>{t.moreAboutStore}<ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <div>
          <ModernTitle title={t.disclosureTitle} />
          <DisclosureRows m={m} />
        </div>
      </section>

      {m.gallery.length > 0 && (
        <section className="mt-16">
          <ModernTitle title={t.storePhotos} />
          <Gallery m={m} variant="classic" />
        </section>
      )}

      <section className="mt-16 grid gap-10 rounded-lg bg-site-soft p-6 sm:p-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-site-ink">{t.openingHours}</h2>
          <HoursTable m={m} />
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-site-ink">{t.visitUs}</h2>
          {m.address && <p className="mt-5 text-base leading-relaxed text-[#3d4540]">{m.address}</p>}
          <ClassicContact m={m} className="mt-6" />
          {m.freshness.nextDueAt && <p className="mt-6 text-[13px] text-site-muted">{t.nextUpdateDue}: {formatIST(m.freshness.nextDueAt, "date", m.lang)}</p>}
        </div>
      </section>

      <section className="mt-16">
        <ModernTitle title={t.faqTitle} />
        <FaqList m={m} variant="modern" />
      </section>
    </div>
  );
}

function ProductRail({ m, title, items, sub }: { m: SiteModel; title: string; items: HomeData["featured"]; sub?: string }) {
  return (
    <section className="mt-14">
      <ModernTitle title={title} sub={sub} action={<Link href={siteHref(m, "/medicines")} className={LINK}>{m.t.viewAll}<ArrowRight className="size-4" aria-hidden /></Link>} />
      {items.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {items.slice(0, 10).map((x, i) => <ProductCard key={x.slug} m={m} item={x} variant="modern" className={i >= 4 ? "max-sm:hidden" : undefined} />)}
        </div>
      ) : <p className="rounded-lg border border-site-line bg-white p-6 text-sm text-site-muted">{m.t.notPublishedYet}</p>}
    </section>
  );
}

function ModernTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div><h2 className="text-balance text-2xl font-semibold text-site-ink sm:text-[28px]">{title}</h2>{sub && <p className="mt-1.5 text-[15px] text-site-muted">{sub}</p>}</div>
      {action}
    </div>
  );
}

export function ModernFooter({ m }: { m: SiteModel }) {
  return (
    <footer className="mt-16 border-t border-site-line bg-site-soft text-[#4b544e]">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5"><Logo m={m} className="size-9 rounded-md" /><p className="text-lg font-semibold text-site-ink">{m.name}</p></div>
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
