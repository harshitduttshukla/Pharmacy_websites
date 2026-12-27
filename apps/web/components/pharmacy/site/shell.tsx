import { DEMO_DATA_NOTICE, THEME_LABELS } from "@pharmasetu/shared";
import { Eye } from "lucide-react";
import Link from "next/link";
import { FreshnessBanner } from "@/components/pharmacy/bits";
import { fraunces } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import type { HomeData, SiteModel } from "./model";
import { brandStyle } from "./model";
import { ClassicFooter, ClassicHeader, ClassicHome } from "./themes/classic";
import { HospitalFooter, HospitalHeader, HospitalHome } from "./themes/hospital";
import { ModernFooter, ModernHeader, ModernHome } from "./themes/modern";
import { PremiumFooter, PremiumHeader, PremiumHome } from "./themes/premium";

const THEMES = {
  classic: { Header: ClassicHeader, Footer: ClassicFooter, Home: ClassicHome, page: "bg-[#FDFBF7]", font: "" },
  modern: { Header: ModernHeader, Footer: ModernFooter, Home: ModernHome, page: "bg-[#F8FAFB]", font: "" },
  premium: { Header: PremiumHeader, Footer: PremiumFooter, Home: PremiumHome, page: "bg-[#F7F3EC]", font: fraunces.variable },
  hospital: { Header: HospitalHeader, Footer: HospitalFooter, Home: HospitalHome, page: "bg-slate-50", font: "" },
} as const;

/** Header, banners and footer of a pharmacy website in its selected (or previewed) design. */
export function SiteShell({ m, current, children }: { m: SiteModel; current: string; children: React.ReactNode }) {
  const th = THEMES[m.theme];
  const overlay = m.theme === "premium" && current === "" && Boolean(m.coverUrl);
  return (
    <div style={brandStyle(m)} className={cn("flex min-h-dvh flex-col text-slate-800", th.page, th.font)} data-theme={m.theme} data-testid="pharmacy-site">
      {m.isDemo && (
        <div className="bg-amber-100 text-amber-900" data-testid="demo-banner">
          <p className="mx-auto max-w-6xl px-4 py-1.5 text-center text-xs font-medium sm:text-sm">{DEMO_DATA_NOTICE[m.lang]}</p>
        </div>
      )}
      {m.previewing && !m.mock && (
        <div className="bg-slate-900 text-white" data-testid="theme-preview-banner">
          <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-xs sm:text-sm">
            <Eye className="size-4" aria-hidden /> {m.t.previewingDesign} <strong>{THEME_LABELS[m.theme][m.lang]}</strong>
            <Link href={m.base} className="underline underline-offset-2">{m.t.exitPreview}</Link>
          </p>
        </div>
      )}
      <FreshnessBanner freshness={m.freshness} t={m.t} lang={m.lang} />
      <div className="relative flex flex-1 flex-col">
        <th.Header m={m} current={current} />
        <main className={cn("flex-1", !overlay && current !== "" && "pb-4")}>{children}</main>
      </div>
      <th.Footer m={m} />
    </div>
  );
}

export function SiteHome({ m, data }: { m: SiteModel; data: HomeData }) {
  const Home = THEMES[m.theme].Home;
  return <Home m={m} data={data} />;
}

/** Inner-page heading in the voice of each design. */
export function PageHead({ m, title, sub, crumbs }: { m: SiteModel; title: string; sub?: string; crumbs?: { href: string; label: string }[] }) {
  const prem = m.theme === "premium";
  return (
    <div className={cn("mx-auto max-w-6xl px-4 pt-8", prem && "max-w-7xl px-5 pt-12")}>
      {crumbs && (
        <nav className="mb-3 text-sm text-slate-600" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.href + i}>{i > 0 && " / "}{i < crumbs.length - 1 ? <Link href={c.href} className="hover:underline">{c.label}</Link> : <span className="text-slate-800">{c.label}</span>}</span>
          ))}
        </nav>
      )}
      <h1 className={cn("text-[var(--brand-2)]", prem ? "font-serif-premium text-4xl font-light sm:text-5xl" : m.theme === "modern" ? "text-3xl font-extrabold tracking-tight text-slate-900" : m.theme === "hospital" ? "text-2xl font-bold text-slate-900" : "font-display text-2xl font-bold sm:text-3xl")}>{title}</h1>
      {sub && <p className={cn("mt-2 max-w-3xl text-sm text-slate-600", prem && "text-base")}>{sub}</p>}
    </div>
  );
}

/** Card surface used on inner pages, per design. */
export function surface(m: SiteModel) {
  return m.theme === "premium" ? "border-t border-[#D9D1C3] pt-6" : m.theme === "modern" ? "rounded-3xl bg-white p-6 ring-1 ring-slate-200" : m.theme === "hospital" ? "rounded-md border border-slate-200 bg-white p-4" : "rounded-2xl border border-[#E6E0D4] bg-white p-6";
}
