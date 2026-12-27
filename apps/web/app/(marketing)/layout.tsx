import { MarketingFooter, MarketingHeader } from "@/components/marketing/site-chrome";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const c = marketing[lang];
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <MarketingHeader c={c} lang={lang} />
      <main id="main" className="flex-1">{children}</main>
      <MarketingFooter c={c} lang={lang} />
    </div>
  );
}
