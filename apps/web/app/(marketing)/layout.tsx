import { MarketingFooter, MarketingHeader, MobileStickyCta } from "@/components/marketing/chrome";
import { RevealOnScroll } from "@/components/marketing/reveal";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const biz = getBusinessConfig();
  return (
    <div className="flex min-h-dvh flex-col bg-white text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-white">
        {c.skip}
      </a>
      <MarketingHeader c={c} lang={lang} />
      <main id="main" className="flex-1">{children}</main>
      <MarketingFooter c={c} lang={lang} biz={biz} />
      <MobileStickyCta c={c} biz={biz} lang={lang} />
      <RevealOnScroll />
    </div>
  );
}
