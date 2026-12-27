import { formatINR, formatIST, ITEM_KIND_LABELS, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE, PRESCRIPTION_NOTICE, type PublicMedicine, type PublicPublicationMeta } from "@pharmasetu/shared";
import { ArrowLeft, CalendarClock, Info, MessageCircle, Phone, Stethoscope } from "lucide-react";
import Link from "next/link";
import { AvailabilityBadge, Price } from "@/components/pharmacy/bits";
import { cn, telHref, whatsappHref } from "@/lib/utils";
import { ProductCard, StockText } from "./common";
import type { SiteModel } from "./model";
import { siteHref } from "./model";
import { ProductImage } from "./pack-shot";

export function ProductDetail({ m, item, related, sameCategory, publication }: { m: SiteModel; item: PublicMedicine; related: PublicMedicine[]; sameCategory: PublicMedicine[]; publication: PublicPublicationMeta }) {
  const t = m.t;
  const prem = m.theme === "premium";
  const hosp = m.theme === "hospital";
  const cl = m.theme === "classic" || m.theme === "modern";
  const rows: [string, React.ReactNode][] = [
    [t.generic, item.genericName ?? "—"],
    [t.manufacturer, item.manufacturer ?? "—"],
    [t.category, item.category ?? "—"],
    [t.strength, item.strength ?? "—"],
    [t.form, item.dosageForm ?? "—"],
    [t.pack, item.packSize ?? "—"],
  ];
  if (item.ptr !== undefined) rows.push([t.ptr, <Price key="ptr" value={item.ptr} />]);
  if (item.ptc !== undefined) rows.push([t.ptc, <Price key="ptc" value={item.ptc} />]);
  if (item.stockQuantity !== undefined && item.stockQuantity !== null) rows.push([t.quantity, item.stockQuantity]);
  const more = [...related, ...sameCategory].slice(0, prem ? 4 : hosp ? 6 : 4);
  const btn = prem ? "rounded-none text-[15px] font-medium" : m.theme === "modern" ? "rounded-full" : hosp ? "rounded-md" : "h-11 rounded-md py-0 font-medium";

  return (
    <div className={cn(cl || hosp ? "wrap pb-16 pt-6" : "mx-auto px-4 pb-12 pt-6", !cl && !hosp && (prem ? "max-w-7xl px-5 pt-10" : "max-w-6xl"))}>
      <Link href={siteHref(m, "/medicines")} className={cn("inline-flex items-center gap-1 text-sm text-slate-600 hover:underline", cl && "text-site-muted hover:text-site-ink")}>
        <ArrowLeft className="size-4" aria-hidden /> {t.backToMedicines}
      </Link>

      <div className={cn("mt-5 grid gap-8", prem ? "lg:grid-cols-[1.15fr_1fr] lg:gap-16" : hosp ? "lg:grid-cols-[280px_1fr_300px] lg:gap-6" : "lg:grid-cols-[1fr_1.1fr] lg:gap-12")}>
        <figure>
          <div className={cn("overflow-hidden", prem ? "aspect-[4/5]" : hosp ? "aspect-square rounded-md border bg-white" : m.theme === "modern" ? "aspect-square rounded-[28px] ring-1 ring-slate-200" : "aspect-[4/3] rounded-md border border-site-line")}>
            <ProductImage m={item} tone={prem ? "warm" : cl ? "light" : "tint"} className={prem ? "p-14" : "p-8"} />
          </div>
          {!item.imageUrl && <figcaption className={cn("mt-2 text-xs text-slate-600", cl && "text-[13px] text-site-muted")}>{t.illustrationNote}</figcaption>}
        </figure>

        <div className="min-w-0">
          {cl ? (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-site-muted">
              <StockText value={item.availability} t={t} />
              <span aria-hidden>·</span>
              <span>{item.kind === "DEVICE" ? t.device : ITEM_KIND_LABELS[item.kind]}</span>
              {item.category && <><span aria-hidden>·</span><span>{item.category}</span></>}
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <AvailabilityBadge value={item.availability} t={t} />
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{item.kind === "DEVICE" ? t.device : ITEM_KIND_LABELS[item.kind]}</span>
            </div>
          )}
          <h1 className={cn("mt-3 text-slate-900", prem ? "font-serif-premium text-4xl font-light leading-tight text-[var(--brand-2)] sm:text-5xl" : m.theme === "modern" ? "text-3xl font-extrabold tracking-tight" : hosp ? "text-2xl font-bold" : "text-balance text-[28px] font-semibold leading-tight text-site-ink sm:text-[34px]")} data-testid="medicine-title">
            {item.brandName}
          </h1>
          {item.genericName && <p className={cn("mt-1 text-slate-600", prem && "text-sm uppercase tracking-[0.14em]", cl && "text-base text-site-muted")}>{item.genericName}</p>}

          <div className={cn("mt-5 flex flex-wrap items-end gap-x-6 gap-y-2", prem ? "border-y border-[#D9D1C3] py-5" : "")}>
            <div>
              <p className={cn("text-xs font-semibold uppercase tracking-wide text-slate-600", cl && "text-[13px] font-normal normal-case tracking-normal text-site-muted")}>{t.mrp}</p>
              <p className={cn("tabular-nums text-slate-900", prem ? "font-serif-premium text-3xl" : cl ? "text-[28px] font-semibold text-site-ink" : "text-3xl font-bold")} data-testid="detail-mrp">{formatINR(item.mrp)}</p>
            </div>
            {item.sellingPrice && item.sellingPrice !== item.mrp && (
              <div>
                <p className={cn("text-xs font-semibold uppercase tracking-wide text-slate-600", cl && "text-[13px] font-normal normal-case tracking-normal text-site-muted")}>{t.sellingPrice}</p>
                <p className="text-xl font-semibold tabular-nums text-[var(--brand)]">{formatINR(item.sellingPrice)}</p>
              </div>
            )}
          </div>

          {item.prescriptionRequired && (
            <div className={cn("mt-5 flex gap-3 p-4 text-sm", cl ? "border-l-2 border-[#9b3d2c] bg-[#faf3f1] text-[15px] text-[#6e2a1e]" : "rounded-lg bg-rose-50 text-rose-900")} role="note" data-testid="rx-notice">
              {!cl && <Stethoscope className="mt-0.5 size-5 shrink-0" aria-hidden />}
              <p className="font-medium">{PRESCRIPTION_NOTICE[m.lang]}</p>
            </div>
          )}

          <dl className={cn("mt-6 grid gap-x-6", prem ? "gap-y-0" : cl ? "gap-y-0 border-t border-site-line" : "gap-y-3 sm:grid-cols-2", hosp && "gap-y-0 overflow-hidden rounded-md border sm:grid-cols-1")}>
            {rows.map(([k, v]) => (
              <div key={k} className={cn(prem ? "flex justify-between gap-4 border-b border-[#E5DED2] py-3" : hosp ? "grid grid-cols-[150px_1fr] gap-3 border-b px-3 py-2 last:border-0 odd:bg-slate-50" : cl ? "grid grid-cols-[9.5rem_1fr] gap-4 border-b border-site-line py-2.5 text-[15px]" : "border-b pb-2")}>
                <dt className={cn("text-xs uppercase tracking-wide text-slate-600", cl && "text-[15px] normal-case tracking-normal text-site-muted")}>{k}</dt>
                <dd className={cn("text-slate-900", prem ? "text-right" : cl ? "text-site-ink" : "mt-0.5", hosp && "mt-0 text-sm")}>{v}</dd>
              </div>
            ))}
          </dl>

          <p className={cn("mt-5 flex items-center gap-2 text-sm text-slate-600", cl && "text-site-muted")} data-testid="detail-published">
            {!cl && <CalendarClock className="size-4 text-[var(--brand)]" aria-hidden />}
            {t.lastPublished}: <strong className="font-semibold text-slate-800">{formatIST(publication.publishedAt, "datetime", m.lang)}</strong>
          </p>

          {!hosp && <ConfirmBox m={m} btn={btn} className="mt-6" />}
        </div>

        {hosp && <ConfirmBox m={m} btn={btn} />}
      </div>

      {more.length > 0 && (
        <section className={cn("mt-14", prem && "mt-20", cl && "mt-16 border-t border-site-line pt-12")} data-testid="related-products">
          <h2 className={cn("mb-5 text-[var(--brand-2)]", prem ? "font-serif-premium text-3xl font-light" : m.theme === "modern" ? "text-2xl font-extrabold text-slate-900" : cl ? "mb-6 text-[24px] font-semibold text-site-ink" : "text-xl font-bold")}>
            {more.length <= related.length ? t.related : related.length > 0 ? t.relatedItems : t.moreInCategory}
          </h2>
          <div className={cn("grid", prem ? "grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4" : m.theme === "modern" ? "grid-cols-2 gap-4 md:grid-cols-4" : hosp ? "gap-2 md:grid-cols-2 lg:grid-cols-3" : "border-t border-site-line sm:grid-cols-2 sm:gap-4 sm:border-0 lg:grid-cols-4")}>
            {more.map((r) => <ProductCard key={r.slug} m={m} item={r} variant={m.theme} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function ConfirmBox({ m, btn, className }: { m: SiteModel; btn: string; className?: string }) {
  const t = m.t;
  return (
    <aside className={cn("space-y-3", className)}>
      <div className={cn("p-5 text-sm text-slate-700", m.theme === "premium" ? "bg-[#EFE8DC]" : m.theme === "hospital" ? "rounded-md border bg-white" : m.theme === "modern" ? "rounded-3xl bg-white ring-1 ring-slate-200" : "rounded-md bg-site-soft text-[15px] text-[#3d4540]")} data-testid="confirm-availability">
        <p className="flex gap-2">{m.theme !== "classic" && <Info className="mt-0.5 size-4 shrink-0 text-[var(--brand)]" aria-hidden />} {MEDICINE_AVAILABILITY_NOTICE[m.lang]}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          {m.phone && (
            <a href={m.mock ? undefined : telHref(m.phone)} className={cn("inline-flex flex-1 items-center justify-center gap-2 bg-[var(--brand)] px-4 py-2.5 font-semibold text-white", btn)} data-testid="detail-call">
              <Phone className="size-4" aria-hidden /> {t.callNow}
            </a>
          )}
          {m.whatsapp && (
            <a href={m.mock ? undefined : whatsappHref(m.whatsapp)} target="_blank" rel="noopener noreferrer" className={cn("inline-flex flex-1 items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-800", btn)}>
              <MessageCircle className="size-4" aria-hidden /> {t.whatsapp}
            </a>
          )}
          {!m.phone && !m.whatsapp && (
            <Link href={siteHref(m, "/contact")} className={cn("inline-flex flex-1 items-center justify-center gap-2 bg-[var(--brand)] px-4 py-2.5 font-semibold text-white", btn)}>{t.contactPharmacy}</Link>
          )}
        </div>
      </div>
      <p className={cn("text-xs text-slate-600", m.theme === "classic" ? "text-[13px] leading-relaxed text-site-muted" : "border border-dashed bg-white/60 p-4")} data-testid="no-medical-advice">{NO_MEDICAL_ADVICE_NOTICE[m.lang]}</p>
    </aside>
  );
}
