import { Clock, FileBadge2, MapPin, MessageCircle, Navigation, Phone, Search, ShieldCheck, UserRound } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { type DesignKey, PREVIEW_MEDICINES, PREVIEW_TEXT } from "@/lib/marketing/designs";
import { cn } from "@/lib/utils";

/**
 * Renders a miniature pharmacy website for a design key. Pure markup (no hooks) so it can be used both in
 * server-rendered galleries and in the client-side preview generator. It is drawn at a fixed design width
 * (see ScaledFrame) — `device` switches between the desktop and the phone layout.
 */
export interface PreviewProps {
  design: DesignKey;
  name?: string;
  city?: string;
  hospital?: boolean;
  color: string;
  device: "desktop" | "mobile";
  lang: Lang;
}

const tint = (pct: number) => `color-mix(in srgb, var(--brand) ${pct}%, white)`;
const shade = (pct: number) => `color-mix(in srgb, var(--brand) ${pct}%, black)`;

function initials(s: string) {
  const parts = s.trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "P").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
}

function StatusPill({ s, t }: { s: "in" | "low" | "out"; t: (typeof PREVIEW_TEXT)[Lang] }) {
  const map = { in: ["bg-emerald-50 text-emerald-700", t.inStock], low: ["bg-amber-50 text-amber-700", t.low], out: ["bg-rose-50 text-rose-700", t.out] } as const;
  return <span className={cn("whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold", map[s][0])}>{map[s][1]}</span>;
}

function ActionButtons({ t, dark, compact, onBrand }: { t: (typeof PREVIEW_TEXT)[Lang]; dark?: boolean; compact?: boolean; onBrand?: boolean }) {
  const base = cn("inline-flex items-center gap-1.5 rounded-full font-semibold", compact ? "h-8 px-3 text-[12px]" : "h-10 px-4 text-[13px]");
  const secondary = dark || onBrand ? "bg-white/12 text-white ring-1 ring-white/25" : "bg-white text-slate-800 ring-1 ring-slate-200";
  return (
    <div className="flex flex-wrap gap-2">
      <span className={base} style={{ background: dark ? tint(55) : onBrand ? "white" : "var(--brand)", color: dark ? shade(70) : onBrand ? "var(--brand)" : "white" }}>
        <Phone className="size-3.5" /> {t.call}
      </span>
      <span className={cn(base, secondary)}>
        <MessageCircle className="size-3.5" /> {t.whatsapp}
      </span>
      <span className={cn(base, secondary)}>
        <Navigation className="size-3.5" /> {t.directions}
      </span>
    </div>
  );
}

function StockList({ t, mobile, dark }: { t: (typeof PREVIEW_TEXT)[Lang]; mobile: boolean; dark?: boolean }) {
  return (
    <div className={cn("rounded-2xl p-4", dark ? "bg-white/[0.06] ring-1 ring-white/10" : "bg-white ring-1 ring-slate-200")}>
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-[14px] font-bold", dark ? "text-white" : "text-slate-900")}>{t.stockTitle}</p>
        <p className={cn("flex items-center gap-1 text-[11px]", dark ? "text-white/60" : "text-slate-500")}>
          <Clock className="size-3" /> {t.updated}
        </p>
      </div>
      <ul className="mt-3 divide-y" style={{ borderColor: dark ? "rgb(255 255 255 / 0.08)" : undefined }}>
        {PREVIEW_MEDICINES.slice(0, mobile ? 4 : 5).map((m) => (
          <li key={m.name} className={cn("flex items-center justify-between gap-3 py-2", dark ? "border-white/10" : "border-slate-100")}>
            <div className="min-w-0">
              <p className={cn("truncate text-[13px] font-semibold", dark ? "text-white" : "text-slate-800")}>{m.name}</p>
              <p className={cn("text-[11px]", dark ? "text-white/50" : "text-slate-500")}>{m.form}</p>
            </div>
            <StatusPill s={m.status} t={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function InfoCards({ t, mobile, dark }: { t: (typeof PREVIEW_TEXT)[Lang]; mobile: boolean; dark?: boolean }) {
  const card = cn("flex items-start gap-3 rounded-2xl p-4", dark ? "bg-white/[0.06] ring-1 ring-white/10" : "bg-white ring-1 ring-slate-200");
  const iconWrap = "grid size-9 shrink-0 place-items-center rounded-xl";
  return (
    <div className={cn("grid gap-3", mobile ? "grid-cols-1" : "grid-cols-1")}>
      <div className={card}>
        <span className={iconWrap} style={{ background: dark ? "rgb(255 255 255 / 0.08)" : tint(12), color: dark ? tint(60) : "var(--brand)" }}>
          <FileBadge2 className="size-4" />
        </span>
        <div>
          <p className={cn("text-[13px] font-bold", dark ? "text-white" : "text-slate-900")}>{t.licence}</p>
          <p className={cn("text-[12px]", dark ? "text-white/60" : "text-slate-500")}>{t.licenceNo}</p>
        </div>
      </div>
      <div className={card}>
        <span className={cn(iconWrap, "rounded-full")} style={{ background: dark ? "rgb(255 255 255 / 0.08)" : tint(12), color: dark ? tint(60) : "var(--brand)" }}>
          <UserRound className="size-4" />
        </span>
        <div>
          <p className={cn("text-[13px] font-bold", dark ? "text-white" : "text-slate-900")}>{t.pharmacist}</p>
          <p className={cn("text-[12px]", dark ? "text-white/60" : "text-slate-500")}>
            {t.pharmacistName} · {t.regNo}
          </p>
        </div>
      </div>
      <div className={card}>
        <span className={iconWrap} style={{ background: dark ? "rgb(255 255 255 / 0.08)" : tint(12), color: dark ? tint(60) : "var(--brand)" }}>
          <MapPin className="size-4" />
        </span>
        <div>
          <p className={cn("text-[13px] font-bold", dark ? "text-white" : "text-slate-900")}>{t.address}</p>
          <p className={cn("text-[12px]", dark ? "text-white/60" : "text-slate-500")}>—</p>
        </div>
      </div>
    </div>
  );
}

function Header({ t, store, city, mobile, dark, hospital, variant }: { t: (typeof PREVIEW_TEXT)[Lang]; store: string; city: string; mobile: boolean; dark?: boolean; hospital?: boolean; variant: DesignKey }) {
  const nav = hospital ? t.navHospital : t.nav;
  return (
    <div className={cn("flex items-center justify-between gap-3", mobile ? "px-4 py-3" : "px-8 py-4", dark ? "text-white" : "text-slate-900", variant === "modern" && !mobile && "py-5")}>
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={cn("grid shrink-0 place-items-center font-bold text-white", variant === "modern" ? "rounded-full" : "rounded-xl", mobile ? "size-8 text-[12px]" : "size-10 text-[14px]")}
          style={{ background: dark ? tint(55) : "var(--brand)", color: dark ? shade(75) : "white" }}
        >
          {initials(store)}
        </span>
        <div className="min-w-0">
          <p className={cn("truncate font-bold leading-tight", mobile ? "text-[14px]" : "text-[16px]", variant === "premium" && "font-serif tracking-tight")}>{store}</p>
          <p className={cn("truncate text-[11px]", dark ? "text-white/55" : "text-slate-500")}>{city}</p>
        </div>
      </div>
      {mobile ? (
        <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-semibold", dark ? "bg-white/10" : "bg-slate-100 text-slate-600")}>EN | <span className="font-deva-sys">हिं</span></span>
      ) : (
        <nav className={cn("flex items-center gap-6 text-[13px] font-medium", dark ? "text-white/75" : "text-slate-600")}>
          {nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
          <span className={cn("rounded-md px-2 py-1 text-[11px] font-semibold", dark ? "bg-white/10 text-white" : "bg-slate-100 text-slate-600")}>EN | <span className="font-deva-sys">हिं</span></span>
        </nav>
      )}
    </div>
  );
}

function SampleBar({ t, dark }: { t: (typeof PREVIEW_TEXT)[Lang]; dark?: boolean }) {
  return (
    <div className={cn("flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold", dark ? "bg-black/30 text-amber-200" : "bg-amber-50 text-amber-800")}>
      <ShieldCheck className="size-3.5" /> {t.sample}
    </div>
  );
}

export function PharmacyPreview({ design, name, city, hospital, color, device, lang }: PreviewProps) {
  const t = PREVIEW_TEXT[lang];
  const store = name?.trim() || t.storeFallback;
  const place = city?.trim() || t.cityFallback;
  const mobile = device === "mobile";
  const isHospital = hospital || design === "hospital";
  const style = { "--brand": color } as React.CSSProperties;
  const px = mobile ? "px-4" : "px-8";

  if (design === "modern") {
    return (
      <div style={style} className="bg-white font-sans text-slate-900">
        <Header t={t} store={store} city={place} mobile={mobile} variant="modern" hospital={isHospital} />
        <div className={cn("relative overflow-hidden", px, mobile ? "pb-6 pt-4" : "pb-10 pt-8")}>
          <div aria-hidden className="absolute -right-20 -top-24 size-80 rounded-full blur-3xl" style={{ background: tint(22) }} />
          <div className={cn("relative", !mobile && "mx-auto max-w-[720px] text-center")}>
            <p className="text-[12px] font-semibold" style={{ color: "var(--brand)" }}>{isHospital ? t.open24 : t.open}</p>
            <p className={cn("mt-2 font-bold leading-[1.1] tracking-tight", mobile ? "text-[24px]" : "text-[40px]")}>{isHospital ? t.taglineHospital : t.tagline}</p>
            <div className={cn("mt-5 flex items-center gap-2 rounded-full bg-white px-4 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.25)] ring-1 ring-slate-200", mobile ? "h-11" : "h-14")}>
              <Search className="size-4 text-slate-400" />
              <span className="truncate text-[13px] text-slate-400">{t.search}</span>
              <span className="ml-auto hidden h-9 items-center rounded-full px-4 text-[12px] font-semibold text-white sm:inline-flex" style={{ background: "var(--brand)" }}>
                <Search className="size-3.5" />
              </span>
            </div>
            <div className={cn("mt-4 flex gap-2", mobile ? "flex-nowrap overflow-hidden" : "flex-wrap justify-center")}>
              {t.categories.map((c) => (
                <span key={c} className="whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold" style={{ background: tint(10), color: shade(80) }}>
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className={cn(px, "pb-6")}>
          <div className={cn("grid gap-3", mobile ? "grid-cols-2" : "grid-cols-4")}>
            {PREVIEW_MEDICINES.slice(0, 4).map((m) => (
              <div key={m.name} className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
                <div className="mb-3 grid h-14 place-items-center rounded-xl" style={{ background: tint(8) }}>
                  <span className="h-5 w-9 rounded-full" style={{ background: tint(35) }} />
                </div>
                <p className="truncate text-[12.5px] font-semibold">{m.name}</p>
                <p className="text-[11px] text-slate-500">{m.form}</p>
                <div className="mt-2">
                  <StatusPill s={m.status} t={t} />
                </div>
              </div>
            ))}
          </div>
          <div className={cn("mt-4 grid gap-3", mobile ? "grid-cols-1" : "grid-cols-3")}>
            <div className="flex items-center gap-3 rounded-2xl p-4 ring-1 ring-slate-200">
              <FileBadge2 className="size-4" style={{ color: "var(--brand)" }} />
              <p className="text-[12px]"><b>{t.licence}</b> · <span className="text-slate-500">{t.licenceNo}</span></p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl p-4 ring-1 ring-slate-200">
              <UserRound className="size-4" style={{ color: "var(--brand)" }} />
              <p className="text-[12px]"><b>{t.pharmacist}</b> · <span className="text-slate-500">{t.regNo}</span></p>
            </div>
            {!mobile && (
              <div className="flex items-center gap-3 rounded-2xl p-4 ring-1 ring-slate-200">
                <Clock className="size-4" style={{ color: "var(--brand)" }} />
                <p className="text-[12px] text-slate-600">{t.updated}</p>
              </div>
            )}
          </div>
        </div>
        <SampleBar t={t} />
      </div>
    );
  }

  if (design === "premium") {
    return (
      <div style={{ ...style, background: `linear-gradient(160deg, ${shade(55)}, ${shade(80)} 60%)` }} className="font-sans text-white">
        <Header t={t} store={store} city={place} mobile={mobile} dark variant="premium" hospital={isHospital} />
        <div className={cn(px, mobile ? "py-6" : "grid grid-cols-[1.15fr_1fr] gap-10 py-10")}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: tint(55) }}>{isHospital ? t.open24 : t.open}</p>
            <p className={cn("mt-3 font-serif leading-[1.05] tracking-tight", mobile ? "text-[28px]" : "text-[46px]")}>{isHospital ? t.taglineHospital : t.tagline}</p>
            <div className="mt-6">
              <ActionButtons t={t} dark compact={mobile} />
            </div>
            <div className={cn("mt-6 flex items-center gap-2 rounded-xl bg-white/[0.07] px-4 ring-1 ring-white/10", mobile ? "h-11" : "h-12")}>
              <Search className="size-4 text-white/50" />
              <span className="truncate text-[13px] text-white/50">{t.search}</span>
            </div>
          </div>
          <div className={cn(mobile && "mt-6", "space-y-3")}>
            <StockList t={t} mobile={mobile} dark />
            {!mobile && <InfoCards t={t} mobile={mobile} dark />}
          </div>
        </div>
        <SampleBar t={t} dark />
      </div>
    );
  }

  if (design === "hospital") {
    return (
      <div style={style} className="bg-slate-50 font-sans text-slate-900">
        <div className="flex items-center justify-center gap-2 py-1.5 text-[11px] font-semibold text-white" style={{ background: shade(70) }}>
          <Clock className="size-3" /> {t.open24}
        </div>
        <div className="bg-white">
          <Header t={t} store={store} city={place} mobile={mobile} variant="hospital" hospital />
        </div>
        <div className={cn(px, "py-5")} style={{ background: "var(--brand)" }}>
          <p className={cn("font-bold text-white", mobile ? "text-[18px]" : "text-[26px]")}>{t.taglineHospital}</p>
          <div className={cn("mt-3 flex items-center gap-2 rounded-lg bg-white px-3", mobile ? "h-10" : "h-11")}>
            <Search className="size-4 text-slate-400" />
            <span className="truncate text-[13px] text-slate-400">{t.search}</span>
          </div>
        </div>
        <div className={cn(px, "py-5", !mobile && "grid grid-cols-[1.6fr_1fr] gap-5")}>
          <div className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <p className="text-[14px] font-bold">{t.priceTitle}</p>
              <p className="text-[11px] text-slate-500">{t.updated}</p>
            </div>
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="text-slate-500" style={{ background: tint(6) }}>
                  {t.cols.map((c, i) => (
                    <th key={c} className={cn("px-4 py-2 font-semibold", i > 0 && "text-right")}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PREVIEW_MEDICINES.slice(0, mobile ? 4 : 5).map((m) => (
                  <tr key={m.name} className="border-t border-slate-100">
                    <td className="max-w-[140px] truncate px-4 py-2 font-medium">{m.name}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{m.mrp}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{m.ptr}</td>
                    <td className="px-4 py-2 text-right font-semibold tabular-nums" style={{ color: "var(--brand)" }}>{m.ptc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={cn(mobile ? "mt-4" : "", "space-y-3")}>
            <InfoCards t={t} mobile={mobile} />
          </div>
        </div>
        <SampleBar t={t} />
      </div>
    );
  }

  // classic — the layout of the live public pharmacy site
  return (
    <div style={style} className="bg-slate-50 font-sans text-slate-900">
      <div className="bg-white">
        <Header t={t} store={store} city={place} mobile={mobile} variant="classic" hospital={isHospital} />
      </div>
      <div className={cn(px, mobile ? "pb-10 pt-6" : "pb-14 pt-10")} style={{ background: `linear-gradient(135deg, var(--brand), ${shade(70)})` }}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
          <Clock className="size-3" /> {isHospital ? t.open24 : t.open}
        </span>
        <p className={cn("mt-3 max-w-[560px] font-bold leading-[1.1] text-white", mobile ? "text-[24px]" : "text-[36px]")}>{store}</p>
        <p className="mt-1 text-[13px] text-white/75">{isHospital ? t.taglineHospital : t.tagline}</p>
        <div className="mt-5">
          <ActionButtons t={t} compact={mobile} onBrand />
        </div>
      </div>
      <div className={cn(px, "-mt-6 pb-6")}>
        <div className={cn("flex items-center gap-2 rounded-xl bg-white px-4 shadow-[0_12px_30px_-16px_rgb(0_0_0/0.35)] ring-1 ring-slate-200", mobile ? "h-11" : "h-12")}>
          <Search className="size-4 text-slate-400" />
          <span className="truncate text-[13px] text-slate-400">{t.search}</span>
        </div>
        <div className={cn("mt-4 grid gap-4", !mobile && "grid-cols-[1.5fr_1fr]")}>
          <StockList t={t} mobile={mobile} />
          <InfoCards t={t} mobile={mobile} />
        </div>
      </div>
      <SampleBar t={t} />
    </div>
  );
}
