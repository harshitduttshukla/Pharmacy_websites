import { formatINR, formatIST, type Freshness, type PublicMedicine } from "@pharmasetu/shared";
import { AlertTriangle, CheckCircle2, Clock, FileText, Package, Stethoscope } from "lucide-react";
import Link from "next/link";
import type { Dict, Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AvailabilityBadge({ value, t, className }: { value: PublicMedicine["availability"]; t: Dict; className?: string }) {
  const map = {
    IN_STOCK: { label: t.inStock, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
    LOW_STOCK: { label: t.lowStock, cls: "bg-amber-50 text-amber-800 ring-amber-200" },
    OUT_OF_STOCK: { label: t.outOfStock, cls: "bg-slate-100 text-slate-600 ring-slate-200" },
  }[value];
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", map.cls, className)}>{map.label}</span>;
}

export function RxBadge({ t }: { t: Dict }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200" title={t.rxRequired}>
      <Stethoscope className="size-3" aria-hidden /> Rx
    </span>
  );
}

export function FreshnessBanner({ freshness, t, lang }: { freshness: Freshness; t: Dict; lang: Lang }) {
  const s = freshness.state;
  const style =
    s === "CURRENT" ? "bg-emerald-50 text-emerald-800" : s === "DUE_SOON" ? "bg-amber-50 text-amber-900" : s === "OVERDUE" ? "bg-orange-100 text-orange-900" : "bg-slate-100 text-slate-700";
  const Icon = s === "CURRENT" ? CheckCircle2 : s === "OVERDUE" ? AlertTriangle : Clock;
  const label = s === "CURRENT" ? t.freshCurrent : s === "DUE_SOON" ? t.freshDueSoon : s === "OVERDUE" ? t.freshOverdue : t.freshNever;
  return (
    <div className={cn("border-b", style)} role={s === "OVERDUE" ? "alert" : "status"} data-testid="freshness-banner" data-state={s}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Icon className="size-4" aria-hidden /> {label}
        </span>
        {freshness.lastPublishedAt && (
          <span>
            {t.lastPublished}: <strong data-testid="last-published">{formatIST(freshness.lastPublishedAt, "datetime", lang)}</strong>
          </span>
        )}
      </div>
    </div>
  );
}

export function Price({ value, className }: { value: string | null | undefined; className?: string }) {
  return <span className={cn("tabular-nums", className)}>{formatINR(value)}</span>;
}

export function MedicineCard({ m, slug, t }: { m: PublicMedicine; slug: string; t: Dict }) {
  return (
    <Link href={`/p/${slug}/medicines/${m.slug}`} className="group flex flex-col rounded-xl border bg-white p-4 shadow-[0_1px_2px_rgba(16,40,56,0.05)] transition hover:border-[var(--brand)] hover:shadow-md" data-testid="medicine-card">
      <div className="flex items-start justify-between gap-2">
        <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--brand)_10%,white)] text-[var(--brand)]">
          {m.kind === "DEVICE" ? <Package className="size-5" /> : <FileText className="size-5" />}
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {m.prescriptionRequired && <RxBadge t={t} />}
          <AvailabilityBadge value={m.availability} t={t} />
        </div>
      </div>
      <h3 className="mt-3 font-semibold leading-snug text-slate-900 group-hover:text-[var(--brand)]">{m.brandName}</h3>
      {m.genericName && <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{m.genericName}</p>}
      <p className="mt-1 text-xs text-slate-500">{[m.strength, m.dosageForm, m.packSize].filter(Boolean).join(" · ")}</p>
      <div className="mt-auto flex items-end justify-between pt-3">
        <div>
          <p className="text-xs text-slate-500">{t.mrp}</p>
          <Price value={m.mrp} className="font-semibold text-slate-900" />
        </div>
        {m.stockQuantity !== undefined && m.stockQuantity !== null && <p className="text-xs text-slate-500">{t.quantity}: {m.stockQuantity}</p>}
      </div>
    </Link>
  );
}

export function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-semibold text-[var(--brand-2)] sm:text-xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
