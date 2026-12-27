import { formatINR, formatIST, type PublicMedicine } from "@pharmasetu/shared";
import { ChevronDown, MessageCircle, Navigation, Phone, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { AvailabilityBadge, RxBadge } from "@/components/pharmacy/bits";
import { OpeningHours } from "@/components/pharmacy/opening-hours";
import { cn, telHref, whatsappHref } from "@/lib/utils";
import type { SiteModel } from "./model";
import { siteHref } from "./model";
import { ProductImage } from "./pack-shot";
import { StoreImage } from "./shell-bits";

export type Variant = "classic" | "modern" | "premium" | "hospital";

export function navLinks(m: SiteModel, current: string) {
  const t = m.t;
  const items: [string, string][] = [
    ["", t.home],
    ["/medicines", t.medicines],
    ["/about", t.aboutNav],
    ["/pharmacists", t.pharmacists],
    ["/licences", t.licences],
    ...(m.isHospital || m.priceListCount > 0 ? ([["/price-list", m.isHospital ? t.priceDisclosure : t.priceList]] as [string, string][]) : []),
    ["/contact", t.contact],
  ];
  return items.map(([path, label]) => ({ href: siteHref(m, path), label, active: path === "" ? current === "" : current.startsWith(path) }));
}

export function SearchForm({ m, variant, id, className, big }: { m: SiteModel; variant: Variant; id: string; className?: string; big?: boolean }) {
  const t = m.t;
  const input = {
    classic: "h-12 rounded-lg border border-slate-300 bg-white pl-10 pr-3",
    modern: "h-12 rounded-md border border-[#cfd5d0] bg-white pl-11 pr-4 focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)]",
    premium: "h-12 rounded-none border-0 border-b border-current/40 bg-transparent pl-8 pr-3 placeholder:text-current/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
    hospital: "h-11 rounded-md border border-slate-300 bg-white pl-10 pr-3",
  }[variant];
  const btn = {
    classic: "h-12 rounded-lg bg-[var(--brand)] px-5 font-semibold text-white",
    modern: "h-12 rounded-md bg-[var(--brand)] px-5 font-medium text-white hover:brightness-110",
    premium: "h-12 rounded-none border border-current px-5 text-[15px] font-medium",
    hospital: "h-11 rounded-md bg-[var(--brand)] px-4 font-semibold text-white",
  }[variant];
  return (
    <form action={m.mock ? undefined : siteHref(m, "/medicines")} method="get" role="search" className={cn("flex gap-2", className)}>
      {m.themeParam && <input type="hidden" name="theme" value={m.themeParam} />}
      <label htmlFor={id} className="sr-only">{t.searchPlaceholder}</label>
      <div className="relative min-w-0 flex-1">
        <Search className={cn("pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 opacity-60", variant === "premium" ? "left-1" : variant === "modern" ? "left-4" : "left-3")} aria-hidden />
        <input id={id} name="q" placeholder={t.searchPlaceholder} className={cn("w-full text-sm outline-none", big && "text-base", input)} />
      </div>
      <button className={cn("shrink-0 text-sm", btn)}>{t.search}</button>
    </form>
  );
}

export function ProductCard({ m, item, variant, className }: { m: SiteModel; item: PublicMedicine; variant: Variant; className?: string }) {
  const t = m.t;
  const href = siteHref(m, `/medicines/${item.slug}`);
  const meta = [item.strength, item.packSize].filter(Boolean).join(" · ");
  if (variant === "classic") {
    const sub = [item.strength, item.packSize].filter(Boolean).join(" · ");
    return (
      <Link href={href} className={cn(className, "group flex min-w-0 gap-4 border-b border-site-line py-4 sm:flex-col sm:gap-0 sm:overflow-hidden sm:rounded-lg sm:border sm:bg-white sm:py-0 sm:transition-colors sm:hover:border-[#b9c1bb]")} data-testid="medicine-card">
        <div className="size-[76px] shrink-0 overflow-hidden rounded-md sm:aspect-[3/2] sm:size-auto sm:rounded-none sm:border-b sm:border-site-line">
          <ProductImage m={item} tone="light" className="p-1.5 sm:p-3" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col sm:p-4">
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-site-ink group-hover:text-[var(--brand)] sm:text-base">{item.brandName}</h3>
          {item.genericName && <p className="mt-0.5 line-clamp-1 text-[13px] text-site-muted">{item.genericName}</p>}
          {sub && <p className="mt-0.5 line-clamp-1 text-[13px] text-site-muted">{sub}</p>}
          {item.manufacturer && <p className="line-clamp-1 text-[13px] text-site-muted">{item.manufacturer}</p>}
          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-2.5">
            <p className="text-[15px] font-semibold tabular-nums text-site-ink">
              {formatINR(item.mrp)} <span className="text-xs font-normal text-site-muted">{t.mrp}</span>
            </p>
            <StockText value={item.availability} t={t} />
          </div>
          {item.prescriptionRequired && <p className="mt-1 text-[13px] text-[#9b3d2c]">{t.rxRequired}</p>}
        </div>
      </Link>
    );
  }
  if (variant === "modern") {
    return (
      <Link href={href} className={cn(className, "group flex flex-col overflow-hidden rounded-lg border border-site-line bg-white transition-colors hover:border-[#b9c1bb]")} data-testid="medicine-card">
        <div className="aspect-square border-b border-site-line"><ProductImage m={item} tone="light" className="p-3" /></div>
        <div className="flex flex-1 flex-col p-3.5">
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-site-ink group-hover:text-[var(--brand)]">{item.brandName}</h3>
          <p className="mt-0.5 line-clamp-1 text-[13px] text-site-muted">{[item.strength, item.packSize].filter(Boolean).join(" · ") || item.manufacturer}</p>
          <div className="mt-auto pt-3">
            <p className="text-base font-semibold tabular-nums text-site-ink">{formatINR(item.mrp)} <span className="text-xs font-normal text-site-muted">{t.mrp}</span></p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px]"><StockText value={item.availability} t={t} />{item.prescriptionRequired && <span className="text-[#9b3d2c]">Rx</span>}</p>
          </div>
        </div>
      </Link>
    );
  }
  if (variant === "premium") {
    return (
      <Link href={href} className="group block" data-testid="medicine-card">
        <div className="aspect-[4/5] overflow-hidden"><ProductImage m={item} tone="warm" className="p-6 transition duration-500 group-hover:scale-[1.03]" /></div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-serif-premium text-lg leading-snug text-[var(--brand-2)]">{item.brandName}</h3>
            <p className="mt-0.5 line-clamp-1 text-[13px] text-slate-600">{item.genericName ?? item.category}</p>
          </div>
          <p className="shrink-0 tabular-nums text-sm text-slate-800">{formatINR(item.mrp)}</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-1"><AvailabilityBadge value={item.availability} t={t} />{item.prescriptionRequired && <RxBadge t={t} />}</div>
      </Link>
    );
  }
  // hospital
  return (
    <Link href={href} className={cn(className, "group flex items-center gap-3 rounded-md border border-site-line bg-white p-3 transition-colors hover:border-[#b9c1bb]")} data-testid="medicine-card">
      <div className="size-14 shrink-0 overflow-hidden rounded"><ProductImage m={item} /></div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-semibold text-site-ink group-hover:text-[var(--brand)]">{item.brandName}</h3>
        <p className="truncate text-[13px] text-site-muted">{item.genericName ?? "—"} · {item.manufacturer}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[13px]"><StockText value={item.availability} t={t} />{item.prescriptionRequired && <span className="text-[#9b3d2c]">· {t.rxRequired}</span>}</p>
      </div>
      <div className="shrink-0 text-right text-xs tabular-nums">
        {"ptc" in item ? (<><p className="text-site-muted">PTC</p><p className="text-[15px] font-semibold text-site-ink">{formatINR(item.ptc)}</p></>) : (<><p className="text-site-muted">{t.mrp}</p><p className="text-[15px] font-semibold text-site-ink">{formatINR(item.mrp)}</p></>)}
      </div>
    </Link>
  );
}

/** Availability as text with a small status dot (Classic design): no pill badges. */
export function StockText({ value, t, className }: { value: PublicMedicine["availability"]; t: SiteModel["t"]; className?: string }) {
  const [label, dot, text] = value === "IN_STOCK" ? [t.inStock, "bg-emerald-600", "text-emerald-800"] : value === "LOW_STOCK" ? [t.lowStock, "bg-amber-500", "text-amber-800"] : [t.outOfStock, "bg-slate-400", "text-site-muted"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px]", text, className)}>
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden />
      {label}
    </span>
  );
}

export function FaqList({ m, variant }: { m: SiteModel; variant: Variant }) {
  const t = m.t;
  const qs: [string, string][] = [[t.faq1q, t.faq1a], [t.faq2q, t.faq2a], [t.faq3q, t.faq3a], [t.faq4q, t.faq4a]];
  return (
    <div className={cn(variant === "premium" ? "divide-y divide-[#D9D1C3] border-y border-[#D9D1C3]" : variant === "modern" ? "grid gap-3 md:grid-cols-2" : variant === "classic" ? "divide-y divide-site-line border-y border-site-line" : "divide-y rounded-md border bg-white")} data-testid="pharmacy-faq">
      {qs.map(([q, a]) => variant === "classic" ? (
        <details key={q} className="group py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium text-site-ink [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="size-5 shrink-0 text-site-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="max-w-[44rem] pb-5 text-[15px] leading-relaxed text-[#3d4540]">{a}</p>
        </details>
      ) : (
        <details key={q} className={cn("group", variant === "modern" ? "rounded-lg border border-site-line bg-white p-5" : "px-5 py-4", variant === "premium" && "px-0 py-5")}>
          <summary className={cn("flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 [&::-webkit-details-marker]:hidden", variant === "premium" && "font-serif-premium text-xl font-normal text-[var(--brand-2)]")}>
            {q}
            <ChevronDown className="size-5 shrink-0 text-site-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function PharmacistCard({ m, variant }: { m: SiteModel; variant: Variant }) {
  const t = m.t;
  const ph = m.pharmacists[0];
  if (!ph) return <p className="text-sm text-slate-600">—</p>;
  return (
    <div className={cn("flex items-center gap-4", variant === "premium" && "flex-col items-start gap-5")} data-testid="pharmacist-card">
      {ph.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={ph.photoUrl} alt={ph.fullName} width={96} height={96} className={cn("shrink-0 object-cover", variant === "premium" ? "size-40 rounded-full" : variant === "hospital" ? "size-16 rounded-md border" : "size-20 rounded-full border-4 border-white shadow-md")} />
      ) : (
        <div className="grid size-20 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400"><UserRound className="size-8" /></div>
      )}
      <div className="min-w-0">
        {m.isDemo && <p className="mb-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">{t.demoProfile}</p>}
        <p className={cn("font-semibold text-slate-900", variant === "premium" && "font-serif-premium text-2xl font-normal text-[var(--brand-2)]")}>{ph.fullName}</p>
        {ph.qualification && <p className="text-sm text-slate-600">{ph.qualification}</p>}
        <p className="mt-1 text-sm text-slate-600">{t.registrationNo}: <span className="font-mono text-slate-900">{ph.registrationNumber}</span></p>
        <p className="text-xs text-slate-600">{ph.stateCouncil}</p>
      </div>
    </div>
  );
}

export function LicenceRows({ m, variant }: { m: SiteModel; variant: Variant }) {
  const t = m.t;
  return (
    <div className={cn("grid gap-3", variant !== "premium" && "sm:grid-cols-2")}>
      {m.licences.map((l) => (
        <div key={l.licenceNumber} data-testid="licence-row" className={cn(variant === "premium" ? "flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D9D1C3] pb-3" : variant === "hospital" ? "rounded-md border border-slate-200 bg-slate-50 p-3" : "rounded-xl bg-[color-mix(in_srgb,var(--brand)_6%,white)] p-4")}>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">{l.licenceTypeLabel}</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900">{l.licenceNumber}</p>
          {variant !== "premium" && <p className="mt-1 text-xs text-slate-600">{t.validUntil}: {l.validUntil ? formatIST(l.validUntil, "date", m.lang) : "—"}</p>}
        </div>
      ))}
    </div>
  );
}

export function Gallery({ m, variant }: { m: SiteModel; variant: Variant }) {
  if (m.gallery.length === 0) return null;
  if (variant === "classic") {
    // Plain grid, captions under the photos (no text over images, no gradients).
    const g = m.gallery.slice(0, 6);
    return (
      <div>
        <div className={cn("grid gap-x-5 gap-y-6", g.length === 1 ? "grid-cols-1" : g.length === 2 || g.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")} data-testid="store-gallery">
          {g.map((img, i) => (
            <figure key={img.url + i}>
              <StoreImage src={img.url} alt={img.caption ?? ""} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] h-auto w-full rounded-md bg-site-soft object-cover" />
              {img.caption && <figcaption className="mt-2 text-[13px] text-site-muted">{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
        {m.isDemo && <p className="mt-4 text-[13px] text-site-muted">{m.t.photosIllustrative}</p>}
      </div>
    );
  }
  const g = m.gallery.slice(0, variant === "premium" ? 5 : 4);
  const n = g.length;
  // Lead photo plus a column of smaller ones; with a single photo it simply fills the row.
  const lead = n >= 3 && variant !== "hospital";
  const radius = variant === "premium" ? "" : variant === "hospital" ? "rounded-md" : variant === "modern" ? "rounded-2xl" : "rounded-xl";
  return (
    <div>
      <div
        className={cn("grid gap-3", lead ? "grid-cols-2 md:grid-cols-[1.5fr_1fr] md:grid-rows-2" : n === 1 ? "grid-cols-1" : n === 2 ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4", lead && n > 3 && "md:grid-cols-[1.5fr_1fr_1fr]")}
        data-testid="store-gallery"
      >
        {g.map((img, i) => (
          <figure
            key={img.url + i}
            className={cn(
              "relative overflow-hidden bg-slate-100",
              radius,
              lead && i === 0 ? "col-span-2 aspect-[4/3] md:col-span-1 md:row-span-2 md:aspect-auto" : n === 1 ? "aspect-[21/9]" : "aspect-[4/3]",
            )}
          >
            <StoreImage src={img.url} alt={img.caption ?? ""} sizes={lead && i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} className="absolute inset-0 h-full w-full object-cover" />
            {img.caption && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6 text-xs text-white">{img.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {m.isDemo && <p className="mt-2 text-xs text-slate-600">{m.t.photosIllustrative}</p>}
    </div>
  );
}

export function ContactActions({ m, variant, dark }: { m: SiteModel; variant: Variant; dark?: boolean }) {
  const t = m.t;
  const primary = variant === "premium" ? "h-11 border border-current px-5 text-[15px] font-medium" : "h-11 rounded-md bg-[var(--brand)] px-5 text-[15px] font-medium text-white hover:brightness-110";
  const secondary = variant === "premium" ? "h-11 px-2 text-[15px] font-medium underline underline-offset-4" : dark ? "h-11 rounded-md border border-white/30 px-5 text-[15px] font-medium text-white hover:bg-white/10" : "h-11 rounded-md border border-[#cfd5d0] bg-white px-5 text-[15px] font-medium text-site-ink hover:border-[#9aa39d]";
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      {m.phone && <a href={m.mock ? undefined : telHref(m.phone)} className={cn("inline-flex items-center gap-2", primary)}><Phone className="size-4" aria-hidden /> {t.callNow}</a>}
      {m.whatsapp && <a href={m.mock ? undefined : whatsappHref(m.whatsapp)} target="_blank" rel="noopener noreferrer" className={cn("inline-flex items-center gap-2", secondary)}><MessageCircle className="size-4" aria-hidden /> {t.whatsapp}</a>}
      {m.mapsUrl && <a href={m.mock ? undefined : m.mapsUrl} target="_blank" rel="noopener noreferrer" className={cn("inline-flex items-center gap-2", secondary)}><Navigation className="size-4" aria-hidden /> {t.directions}</a>}
    </div>
  );
}

export function Hours({ m }: { m: SiteModel }) {
  return <OpeningHours hours={m.hours} t={m.t} lang={m.lang} />;
}

export function lastPublishedText(m: SiteModel, kind: "date" | "datetime" = "datetime") {
  return m.freshness.lastPublishedAt ? formatIST(m.freshness.lastPublishedAt, kind, m.lang) : "—";
}

export function availableCount(m: SiteModel) {
  return m.publication ? m.publication.inStockCount + m.publication.lowStockCount : 0;
}
