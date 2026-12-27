import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { buttonVariants } from "@/components/ui/variants";
import type { Lang } from "@/lib/i18n";
import type { MarketingContent } from "@/lib/marketing-content";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export function MarketingHeader({ c, lang }: { c: MarketingContent; lang: Lang }) {
  const links = [
    { href: "/features", label: c.nav.features },
    { href: "/how-it-works", label: c.nav.how },
    { href: "/pricing", label: c.nav.pricing },
    { href: "/regulatory", label: c.nav.regulatory },
    { href: "/demo", label: c.nav.demo },
  ];
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" aria-label="PharmaSetu home"><Logo /></Link>
        <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">{l.label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LangSwitch lang={lang} className="hidden sm:inline-flex" />
          <Link href="/login" className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex" })}>{c.nav.login}</Link>
          <Link href="/contact" className={buttonVariants({ className: "hidden sm:inline-flex" })}>{c.nav.bookDemo}</Link>
          <MobileNav links={[...links, { href: "/contact", label: c.nav.contact }, { href: "/login", label: c.nav.login }]} lang={lang} />
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter({ c, lang }: { c: MarketingContent; lang: Lang }) {
  return (
    <footer className="border-t bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo inverted />
          <p className="max-w-sm text-sm text-white/75">{c.footer.tagline}</p>
          <LangSwitch lang={lang} tone="dark" />
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">{c.footer.product}</p>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link href="/features" className="hover:text-white">{c.nav.features}</Link></li>
            <li><Link href="/how-it-works" className="hover:text-white">{c.nav.how}</Link></li>
            <li><Link href="/pricing" className="hover:text-white">{c.nav.pricing}</Link></li>
            <li><Link href="/demo" className="hover:text-white">{c.nav.demo}</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">{c.footer.company}</p>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link href="/regulatory" className="hover:text-white">{c.nav.regulatory}</Link></li>
            <li><Link href="/contact" className="hover:text-white">{c.nav.contact}</Link></li>
            <li><Link href="/login" className="hover:text-white">{c.nav.login}</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">{c.footer.legal}</p>
          <ul className="space-y-2 text-sm text-white/75">
            <li><Link href="/terms" className="hover:text-white">{c.footer.terms}</Link></li>
            <li><Link href="/privacy" className="hover:text-white">{c.footer.privacy}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs leading-relaxed text-white/60 sm:px-6">
          <p>{c.footer.disclaimer}</p>
          <p className="mt-2">© {new Date().getFullYear()} PharmaSetu</p>
        </div>
      </div>
    </footer>
  );
}
