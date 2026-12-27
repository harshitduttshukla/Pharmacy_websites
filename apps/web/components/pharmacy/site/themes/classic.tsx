import { formatIST, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, MapPin, MessageCircle, Navigation, Phone, Search } from "lucide-react";
import Link from "next/link";
import { cn, telHref, whatsappHref } from "@/lib/utils";
import { availableCount, FaqList, lastPublishedText, navLinks, ProductCard } from "../common";
import type { HomeData, SiteModel } from "../model";
import { siteHref } from "../model";
import { MobileMenu } from "../nav-menu";
import { groupedHours, Logo, StoreImage, todayHours } from "../shell-bits";

/*
 * Classic design (V5). A real neighbourhood pharmacy website: one compact header, a photograph of the shop,
 * a working medicine search, the published stock list and the public disclosures as plain, readable rows.
 * Type: DM Sans 400/500/600 (see .site in globals.css). One brand colour, used for actions and links only.
 */

export const H2 = "text-[26px] font-semibold leading-tight text-site-ink sm:text-[30px]";
export const LINK = "inline-flex min-h-6 items-center gap-1.5 text-[15px] font-medium text-[var(--brand)] underline-offset-4 hover:underline";
export const BTN = "inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-[15px] font-medium transition-colors";

export function ClassicHeader({ m, current }: { m: SiteModel; current: string }) {
  const links = navLinks(m, current);
  const today = todayHours(m);
  const call = m.phone ? (
    <a href={m.mock ? undefined : telHref(m.phone)} className={cn(BTN, "w-full bg-[var(--brand)] text-white")}>
      <Phone className="size-4" aria-hidden /> {m.t.callUs} {m.phone}
    </a>
  ) : undefined;
  return (
    <header className="sticky top-0 z-30 border-b border-site-line bg-white">
      <div className="wrap flex h-16 items-center gap-3 sm:gap-4 lg:h-[72px] xl:gap-6">
        <Link href={siteHref(m)} className="flex min-w-0 items-center gap-2.5 sm:gap-3" aria-current={current === "" ? "page" : undefined}>
          <Logo m={m} className="size-9 rounded-md text-lg sm:size-10" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[15px] font-semibold text-site-ink sm:text-[17px]">{m.name}</span>
            <span className="block truncate text-[13px] text-site-muted">
              {[m.city, today && `${m.t.today} ${today}`].filter(Boolean).join(" · ")}
            </span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center lg:flex" aria-label="Main">
          {links.slice(1).map((l) => (
            <Link
              key={l.label}
              href={l.href}
              aria-current={l.active ? "page" : undefined}
              className={cn("whitespace-nowrap px-2 py-2 text-[15px] font-medium transition-colors xl:px-3", l.active ? "text-[var(--brand)]" : "text-[#3d4540] hover:text-site-ink")}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ml-2">
          {m.phone && (
            <a href={m.mock ? undefined : telHref(m.phone)} className={cn(BTN, "hidden h-10 bg-[var(--brand)] px-4 text-white hover:brightness-110 sm:inline-flex")}>
              <Phone className="size-4" aria-hidden />
              <span className="lg:hidden xl:inline">{m.phone}</span>
              <span className="hidden lg:inline xl:hidden">{m.t.callUs}</span>
            </a>
          )}
          {m.phone && (
            <a href={m.mock ? undefined : telHref(m.phone)} className="grid size-10 place-items-center rounded-md border border-site-line text-site-ink sm:hidden" aria-label={`${m.t.callUs} ${m.phone}`}>
              <Phone className="size-[18px]" aria-hidden />
            </a>
          )}
          <MobileMenu
            links={links}
            label={m.t.menu}
            footer={
              <div className="space-y-4">{call}</div>
            }
          />
        </div>
      </div>
    </header>
  );
}

export function ClassicHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const t = m.t;
  const published = lastPublishedText(m);
  const interior = m.gallery.find((g) => g.url !== m.coverUrl);
  return (
    <>
      {/* Hero: the shop itself. Text on white beside the photograph (stacked on phones), no overlays. */}
      <section className="border-b border-site-line">
        <div className="lg:grid lg:min-h-[540px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
          <div className="lg:order-2">
            {m.coverUrl ? (
              <StoreImage src={m.coverUrl} alt={m.isDemo ? `${m.name} (illustration)` : m.name} priority sizes="(min-width: 1024px) 53vw, 100vw" className="aspect-[3/2] h-auto w-full object-cover object-[center_30%] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[540px]" />
            ) : (
              <div className="aspect-[3/2] w-full bg-site-soft lg:aspect-auto lg:h-full" />
            )}
          </div>
          <div className="flex items-center lg:order-1">
            <div className="w-full px-5 py-8 sm:px-8 sm:py-10 lg:ml-auto lg:max-w-[600px] lg:py-16 lg:pl-8 lg:pr-14">
              <h1 className="text-pretty text-[32px] font-semibold leading-[1.15] text-site-ink sm:text-[40px] xl:text-[46px] xl:leading-[1.12]">{m.heading}</h1>
              <p className="mt-4 max-w-[34rem] text-base leading-relaxed text-[#3d4540] sm:text-[17px]">{m.description}</p>
              <HeroSearch m={m} />
              <p className="mt-4 text-sm leading-relaxed text-site-muted" data-testid="hero-published">
                {t.publishedOn}: <span className="font-medium text-site-ink">{published}</span>
                {m.publication && <span className="block">{t.availableOfTotal.replace("{a}", String(availableCount(m))).replace("{b}", String(m.publication.itemCount))}</span>}
              </p>
            </div>
          </div>
        </div>
      </section>

      {m.categories.length > 0 && (
        <section className="wrap py-14 lg:py-16">
          <SectionHead title={t.categoriesTitle} action={<Link href={siteHref(m, "/medicines")} className={LINK}>{t.allMedicines}<ArrowRight className="size-4" aria-hidden /></Link>} />
          <ul className="grid grid-cols-2 gap-x-5 border-t border-site-line sm:gap-x-8 lg:grid-cols-4">
            {m.categories.slice(0, 12).map((c) => (
              <li key={c.slug} className="border-b border-site-line">
                <Link href={siteHref(m, "/medicines", { category: c.slug })} className="group flex h-full items-baseline justify-between gap-3 py-3 text-sm sm:py-3.5 sm:text-[15px]">
                  <span className="font-medium text-site-ink group-hover:text-[var(--brand)]">{c.name}</span>
                  <span className="shrink-0 text-sm tabular-nums text-site-muted">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-t border-site-line bg-site-soft">
        <div className="wrap py-14 lg:py-16">
          <SectionHead
            title={t.inStockThisWeek}
            sub={t.fromStockList.replace("{date}", published)}
            subTestId="availability-notice"
            action={<Link href={siteHref(m, "/medicines")} className={LINK}>{t.viewAll}<ArrowRight className="size-4" aria-hidden /></Link>}
          />
          {data.featured.length ? (
            <Listing m={m} items={data.featured.slice(0, 8)} phone={4} />
          ) : (
            <p className="border-y border-site-line py-6 text-[15px] text-site-muted">{t.notPublishedYet}</p>
          )}
          {data.essentials.length > 0 && (
            <div className="mt-14">
              <SectionHead title={t.essentials} sub={t.essentialsSub} level={3} />
              <Listing m={m} items={data.essentials.slice(0, 4)} phone={2} />
            </div>
          )}
          <p className="mt-8 text-[13px] text-site-muted">{PRESCRIPTION_NOTICE[m.lang]}</p>
        </div>
      </section>

      {/* About the shop: a readable paragraph next to a photograph of the inside. */}
      <section className="wrap grid gap-8 py-14 lg:grid-cols-2 lg:gap-14 lg:py-20">
        <div className="lg:py-2">
          <h2 className={cn(H2, "text-balance")}>{t.aboutStore}</h2>
          <p className="mt-5 max-w-[38rem] whitespace-pre-line text-base leading-[1.7] text-[#3d4540] sm:text-[17px]">{m.about ?? m.description}</p>
          {m.address && (
            <p className="mt-5 flex max-w-[38rem] gap-2 text-[15px] text-[#3d4540]">
              <MapPin className="mt-[3px] size-4 shrink-0 text-site-muted" aria-hidden />
              {m.address}
            </p>
          )}
          <Link href={siteHref(m, "/about")} className={cn(LINK, "mt-6")}>{t.moreAboutStore}<ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        {interior && (
          <figure>
            <StoreImage src={interior.url} alt={interior.caption ?? ""} sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[3/2] h-auto w-full rounded-md object-cover" />
            {(interior.caption || m.isDemo) && (
              <figcaption className="mt-2 text-[13px] text-site-muted">
                {m.isDemo ? t.photosIllustrative : interior.caption}
              </figcaption>
            )}
          </figure>
        )}
      </section>

      {/* Public disclosures as label–value rows, not dashboard tiles. */}
      <section className="border-t border-site-line">
        <div className="wrap py-14 lg:py-20">
          <h2 className={cn(H2, "text-balance")}>{t.disclosureTitle}</h2>
          <DisclosureRows m={m} />
        </div>
      </section>

      <section className="border-t border-site-line bg-site-soft">
        <div className="wrap grid gap-10 py-14 md:grid-cols-2 lg:gap-14 lg:py-20">
          <div>
            <h2 className={cn(H2, "text-balance")}>{t.openingHours}</h2>
            <HoursTable m={m} />
          </div>
          <div>
            <h2 className={cn(H2, "text-balance")}>{t.visitUs}</h2>
            {m.address && <p className="mt-5 text-base leading-relaxed text-[#3d4540]">{m.address}</p>}
            {m.phone && (
              <p className="mt-3 text-base">
                <a href={m.mock ? undefined : telHref(m.phone)} className="font-medium text-site-ink underline-offset-4 hover:underline">{m.phone}</a>
              </p>
            )}
            <ClassicContact m={m} className="mt-6" />
            <p className="mt-6 text-[13px] leading-relaxed text-site-muted">{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>
          </div>
        </div>
      </section>

      <section className="wrap py-14 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <h2 className={cn(H2, "text-balance")}>{t.faqTitle}</h2>
          <FaqList m={m} variant="classic" />
        </div>
      </section>
    </>
  );
}

function HeroSearch({ m }: { m: SiteModel }) {
  const t = m.t;
  return (
    <form action={m.mock ? undefined : siteHref(m, "/medicines")} method="get" role="search" className="mt-7 flex max-w-[34rem] gap-2">
      {m.themeParam && <input type="hidden" name="theme" value={m.themeParam} />}
      <label htmlFor="hero-q" className="sr-only">{t.searchPlaceholder}</label>
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-site-muted" aria-hidden />
        <input
          id="hero-q"
          name="q"
          placeholder={t.searchPlaceholder}
          className="h-12 w-full rounded-md border border-[#cfd5d0] bg-white pl-11 pr-3 text-base text-site-ink outline-none transition-colors placeholder:text-[#7c847f] focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)]"
        />
      </div>
      <button className={cn(BTN, "h-12 shrink-0 bg-[var(--brand)] text-white hover:brightness-110")}>{t.search}</button>
    </form>
  );
}

export function SectionHead({ title, sub, action, subTestId, level = 2 }: { title: string; sub?: string; action?: React.ReactNode; subTestId?: string; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-[44rem]">
        <H className={level === 2 ? H2 : "text-xl font-semibold text-site-ink sm:text-[22px]"}>{title}</H>
        {sub && <p className="mt-2 text-[15px] leading-relaxed text-site-muted" data-testid={subTestId}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** Product listing: rows on phones, a grid from tablets up. */
export function Listing({ m, items, cols = "lg:grid-cols-4", phone }: { m: SiteModel; items: HomeData["featured"]; cols?: string; phone?: number }) {
  return (
    <div className={cn("grid border-t border-site-line sm:grid-cols-2 sm:gap-4 sm:border-0", cols)}>
      {items.map((x, i) => <ProductCard key={x.slug} m={m} item={x} variant="classic" className={phone !== undefined && i >= phone ? "max-sm:hidden" : undefined} />)}
    </div>
  );
}

export function DisclosureRows({ m }: { m: SiteModel }) {
  const t = m.t;
  const ph = m.pharmacists[0];
  const row = "grid gap-1.5 border-b border-site-line py-5 md:grid-cols-[14rem_1fr] md:gap-8";
  const label = "text-[15px] font-medium text-site-ink";
  return (
    <dl className="mt-8 border-t border-site-line">
      <div className={row}>
        <dt className={label}>{t.pharmacistInCharge}</dt>
        <dd>
          {ph ? (
            <div className="flex items-start gap-4" data-testid="pharmacist-card">
              {ph.photoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ph.photoUrl} alt={m.isDemo ? t.illustrationNoteAvatar : ph.fullName} width={56} height={56} className="size-14 shrink-0 rounded-md bg-site-soft object-cover" />
              )}
              <div className="min-w-0 text-[15px] leading-relaxed">
                <p className="font-medium text-site-ink">
                  {ph.fullName}
                  {ph.qualification && <span className="font-normal text-site-muted">, {ph.qualification}</span>}
                </p>
                <p className="text-[#3d4540]">
                  {t.registrationNo} <span className="tabular-nums">{ph.registrationNumber}</span> · {ph.stateCouncil}
                </p>
                {m.isDemo && <p className="mt-1 text-[13px] text-site-muted">{t.illustrationNoteAvatar}</p>}
                <Link href={siteHref(m, "/pharmacists")} className={cn(LINK, "mt-2 text-sm")}>{t.pharmacistDetails}<ArrowRight className="size-3.5" aria-hidden /></Link>
              </div>
            </div>
          ) : (
            <span className="text-site-muted">—</span>
          )}
        </dd>
      </div>
      <div className={row}>
        <dt className={label}>{t.drugLicences}</dt>
        <dd className="text-[15px]">
          {m.licences.length ? (
            <ul className="space-y-2">
              {m.licences.map((l) => (
                <li key={l.licenceNumber} data-testid="licence-row" className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="w-[4.5rem] shrink-0 text-site-muted">{l.licenceTypeLabel}</span>
                  <span className="font-medium tabular-nums text-site-ink">{l.licenceNumber}</span>
                  {l.validUntil && <span className="text-site-muted">{t.validUntil} {formatIST(l.validUntil, "date", m.lang)}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-site-muted">—</span>
          )}
          <Link href={siteHref(m, "/licences")} className={cn(LINK, "mt-3 text-sm")}>{t.licenceInfo}<ArrowRight className="size-3.5" aria-hidden /></Link>
        </dd>
      </div>
      <div className={row}>
        <dt className={label}>{t.stockList}</dt>
        <dd className="text-[15px] leading-relaxed text-[#3d4540]">
          {m.publication ? (
            <>
              <p>
                {t.publishedOn} <span className="font-medium text-site-ink">{lastPublishedText(m)}</span>
                {m.freshness.nextDueAt && <>, {t.nextUpdate.replace("{date}", formatIST(m.freshness.nextDueAt, "date", m.lang))}</>}.
              </p>
              <p>{t.availableOfTotal.replace("{a}", String(availableCount(m))).replace("{b}", String(m.publication.itemCount))}.</p>
            </>
          ) : (
            <p>{t.notPublishedYet}</p>
          )}
          {m.licenceHolder && <p className="mt-1 text-site-muted">{t.licenceHolder}: {m.licenceHolder}</p>}
        </dd>
      </div>
    </dl>
  );
}

export function HoursTable({ m }: { m: SiteModel }) {
  const rows = groupedHours(m);
  if (!rows.length) return <p className="mt-5 text-site-muted">—</p>;
  return (
    <table className="mt-5 w-full max-w-md text-[15px]">
      <tbody>
        {rows.map((r) => (
          <tr key={r.days} className="border-b border-site-line last:border-0">
            <th scope="row" className={cn("py-3 pr-6 text-left font-normal text-[#3d4540]", r.includesToday && "font-medium text-site-ink")}>
              {r.days}
              {r.includesToday && <span className="ml-2 text-[13px] font-normal text-site-muted">({m.t.today})</span>}
            </th>
            <td className={cn("py-3 text-right tabular-nums text-[#3d4540]", r.includesToday && "font-medium text-site-ink")}>{r.hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ClassicContact({ m, className }: { m: SiteModel; className?: string }) {
  const t = m.t;
  const ghost = cn(BTN, "border border-[#cfd5d0] bg-white text-site-ink hover:border-[#9aa39d]");
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className={cn(BTN, "bg-[var(--brand)] text-white hover:brightness-110")}><Phone className="size-4" aria-hidden />{t.callNow}</a>}
      {m.whatsapp && <a href={m.mock ? undefined : whatsappHref(m.whatsapp)} target="_blank" rel="noopener noreferrer" className={ghost}><MessageCircle className="size-4" aria-hidden />{t.whatsapp}</a>}
      {m.mapsUrl && <a href={m.mock ? undefined : m.mapsUrl} target="_blank" rel="noopener noreferrer" className={ghost}><Navigation className="size-4" aria-hidden />{t.directions}</a>}
    </div>
  );
}

export function ClassicFooter({ m }: { m: SiteModel }) {
  const t = m.t;
  return (
    <footer className="bg-[#1d2421] text-[#c9cfcb]">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          <p className="text-[17px] font-semibold text-white">{m.name}</p>
          {m.address && <p className="mt-3 text-sm leading-relaxed">{m.address}</p>}
          {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className="mt-2 inline-block py-1 text-sm font-medium text-white hover:underline">{m.phone}</a>}
        </div>
        <div>
          <p className="text-sm font-medium text-white">{t.sitePages}</p>
          <FooterLinks m={m} className="mt-3" />
        </div>
        <div>
          <p className="text-sm font-medium text-white">{t.openingHours}</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {groupedHours(m).map((r) => (
              <li key={r.days}>
                <span className="text-[#9aa49e]">{r.days}</span> {r.hours}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 text-[13px] leading-relaxed text-[#9aa49e]">
          <p>{MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>
          <p>{NO_MEDICAL_ADVICE_NOTICE[m.lang]}</p>
        </div>
      </div>
      <FooterBottom m={m} className="border-white/10 text-[#9aa49e]" />
    </footer>
  );
}

export function FooterLinks({ m, className }: { m: SiteModel; className?: string }) {
  return (
    <ul className={cn("space-y-1.5 text-sm", className)}>
      {navLinks(m, "x").map((l) => (
        <li key={l.href + l.label}>
          <Link href={l.href} className="hover:underline">{l.label}</Link>
        </li>
      ))}
      <li>
        <Link href={siteHref(m, "/privacy")} className="hover:underline">{m.t.privacy}</Link>
      </li>
    </ul>
  );
}

export function FooterBottom({ m, className }: { m: SiteModel; className?: string }) {
  return (
    <div className={cn("border-t", className)}>
      <p className="wrap py-5 text-xs leading-relaxed">
        © {new Date().getFullYear()} {m.name}. {m.t.poweredBy} <Link href={m.mock ? "#" : "/"} className="underline underline-offset-2">PharmaSetu</Link>. {m.t.scanInfo}
      </p>
    </div>
  );
}
