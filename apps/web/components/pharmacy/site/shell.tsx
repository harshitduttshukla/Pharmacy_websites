import { THEME_LABELS } from "@pharmasetu/shared";
import { Eye } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { formatIST } from "@pharmasetu/shared";
import { fraunces } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import type { HomeData, SiteModel } from "./model";
import { brandStyle } from "./model";
import { ClassicFooter, ClassicHeader, ClassicHome } from "./themes/classic";
import { HospitalFooter, HospitalHeader, HospitalHome } from "./themes/hospital";
import { ModernFooter, ModernHeader, ModernHome } from "./themes/modern";
import { PremiumFooter, PremiumHeader, PremiumHome } from "./themes/premium";

const THEMES = {
  classic: { Header: ClassicHeader, Footer: ClassicFooter, Home: ClassicHome, page: "bg-white", font: "" },
  modern: { Header: ModernHeader, Footer: ModernFooter, Home: ModernHome, page: "bg-[#F8FAFB]", font: "" },
  premium: { Header: PremiumHeader, Footer: PremiumFooter, Home: PremiumHome, page: "bg-[#F7F3EC]", font: fraunces.variable },
  hospital: { Header: HospitalHeader, Footer: HospitalFooter, Home: HospitalHome, page: "bg-white", font: "" },
} as const;

/** Header, banners and footer of a pharmacy website in its selected (or previewed) design. */
export function SiteShell({ m, current, children }: { m: SiteModel; current: string; children: React.ReactNode }) {
  const th = THEMES[m.theme];
  const overlay = m.theme === "premium" && current === "" && Boolean(m.coverUrl);
  return (
    <div style={brandStyle(m)} className={cn("site flex min-h-dvh flex-col", th.page, th.font)} data-theme={m.theme} data-testid="pharmacy-site">
      <a href="#site-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#202522] focus:px-4 focus:py-2 focus:text-white">
        {m.t.skipToContent}
      </a>
      {m.previewing && !m.mock && (
        <div className="bg-[#202522] text-white" data-testid="theme-preview-banner">
          <p className="wrap flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-[13px]">
            <Eye className="size-4" aria-hidden /> {m.t.previewingDesign} <strong className="font-semibold">{THEME_LABELS[m.theme][m.lang]}</strong>
            <Link href={m.base} className="underline underline-offset-2">{m.t.exitPreview}</Link>
          </p>
        </div>
      )}
      <SiteNotices m={m} />
      <div className="relative flex flex-1 flex-col">
        <th.Header m={m} current={current} />
        <main id="site-main" tabIndex={-1} className={cn("flex-1 outline-none", !overlay && current !== "" && "pb-4")}>{children}</main>
      </div>
      <th.Footer m={m} />
    </div>
  );
}

/**
 * One quiet line above the header: the demo notice (demo stores only) and the stock-list freshness, which every
 * public page must show. An overdue list turns the line amber so the warning cannot be missed.
 */
function SiteNotices({ m }: { m: SiteModel }) {
  const f = m.freshness;
  const s = f.state;
  const label = s === "CURRENT" ? m.t.freshCurrent : s === "DUE_SOON" ? m.t.freshDueSoon : s === "OVERDUE" ? m.t.freshOverdue : m.t.freshNever;
  const warn = s === "OVERDUE";
  // Classic and Hospital keep the language switch here, so the header stays one compact row.
  const lang = !m.mock && (m.theme === "classic" || m.theme === "hospital");
  return (
    <div className={cn("border-b text-[13px] leading-snug", warn ? "border-amber-200 bg-amber-50 text-amber-950" : "border-site-line bg-site-soft text-[#4b544e]")}>
      <div className="wrap flex flex-col gap-1 py-2 md:flex-row md:items-center md:justify-between md:gap-6">
        {(m.isDemo || lang) && (
        <div className="flex items-start justify-between gap-4">
          {m.isDemo ? (
            <p data-testid="demo-banner">
              <span className="md:hidden">{m.t.demoShorter}</span>
              <span className="max-md:hidden">{m.t.demoShort}</span>
            </p>
          ) : (
            <span />
          )}
          {lang && <LangSwitch lang={m.lang} plain className="-my-1 shrink-0 text-[13px] md:hidden" />}
        </div>
        )}
        <p className="flex items-start gap-2 md:ml-auto md:text-right" role={warn ? "alert" : "status"} data-testid="freshness-banner" data-state={s}>
          <span className={cn("mt-[7px] size-1.5 shrink-0 rounded-full", s === "CURRENT" ? "bg-emerald-600" : warn ? "bg-amber-600" : "bg-amber-500")} aria-hidden />
          <span>
            {label}
            {f.lastPublishedAt && (
              <>
                {" · "}
                {m.t.lastPublished}: <strong className="font-medium" data-testid="last-published">{formatIST(f.lastPublishedAt, "datetime", m.lang)}</strong>
              </>
            )}
          </span>
        </p>
        {lang && <LangSwitch lang={m.lang} plain className="-my-1 shrink-0 text-[13px] max-md:hidden" />}
      </div>
    </div>
  );
}

export function SiteHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const Home = THEMES[m.theme].Home;
  return <Home m={m} data={data} />;
}

/** Inner-page heading in the voice of each design. */
export function PageHead({ m, title, sub, crumbs }: { m: SiteModel; title: string; sub?: string; crumbs?: { href: string; label: string }[] }) {
  if (m.theme !== "premium") {
    return (
      <div className="wrap pt-8 lg:pt-10">
        {crumbs && (
          <nav className="mb-3 text-[13px] text-site-muted" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.href + i}>
                {i > 0 && <span className="px-1.5" aria-hidden>/</span>}
                {i < crumbs.length - 1 ? <Link href={c.href} className="hover:text-site-ink hover:underline">{c.label}</Link> : <span className="text-site-ink">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-[28px] font-semibold leading-tight text-site-ink sm:text-[34px]">{title}</h1>
        {sub && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-site-muted">{sub}</p>}
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      {crumbs && (
        <nav className="mb-3 text-sm text-slate-600" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.href + i}>{i > 0 && " / "}{i < crumbs.length - 1 ? <Link href={c.href} className="hover:underline">{c.label}</Link> : <span className="text-slate-800">{c.label}</span>}</span>
          ))}
        </nav>
      )}
      <h1 className="font-serif-premium text-4xl font-light text-[var(--brand-2)] sm:text-5xl">{title}</h1>
      {sub && <p className="mt-2 max-w-3xl text-base text-slate-600">{sub}</p>}
    </div>
  );
}

/** Body container of inner pages, per design. Classic shares the header's container so every edge lines up. */
export function bodyWrap(m: SiteModel) {
  return m.theme !== "premium" ? "wrap py-8 lg:py-10" : cn("mx-auto max-w-6xl px-4 py-8", m.theme === "premium" && "max-w-7xl px-5");
}

/** Card surface used on inner pages, per design. */
export function surface(m: SiteModel) {
  return m.theme === "premium" ? "border-t border-[#D9D1C3] pt-6" : "border-t border-site-line pt-6";
}
