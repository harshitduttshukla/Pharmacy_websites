import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import type { Lang } from "@/lib/i18n";
import { whatsappLink, type BusinessConfig } from "@/lib/marketing/config";
import type { MarketingCopy } from "@/lib/marketing/content";
import { Logo } from "./logo";
import { MarketingNav, NavLogo } from "./nav";
import { btn, Container } from "./ui";

export function MarketingHeader({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/75">
      <Container className="flex h-16 items-center">
        <NavLogo />
        <MarketingNav
          lang={lang}
          groups={[
            { key: "product", label: c.nav.product, items: c.nav.productItems },
            { key: "solutions", label: c.nav.solutions, items: c.nav.solutionItems },
            { key: "resources", label: c.nav.resources, items: c.nav.resourceItems },
          ]}
          links={[
            { href: "/website-designs", label: c.nav.designs },
            { href: "/pricing", label: c.nav.pricing },
          ]}
          signIn={c.nav.signIn}
          getStarted={c.nav.getStarted}
          openMenu={c.nav.openMenu}
          closeMenu={c.nav.closeMenu}
        />
      </Container>
    </header>
  );
}

export function WhatsAppButton({ biz, lang, label, variant = "lime", className }: { biz: BusinessConfig; lang: Lang; label: string; variant?: "lime" | "outline" | "outline-dark" | "primary"; className?: string }) {
  if (!biz.whatsapp) return null; // never link to a placeholder number
  return (
    <a href={whatsappLink(biz.whatsapp, lang)} target="_blank" rel="noopener noreferrer" className={btn(variant, "lg", className)} data-testid="whatsapp-cta">
      <MessageCircle aria-hidden /> {label}
    </a>
  );
}

/** Sticky bottom bar on phones: the primary action is always one thumb-tap away. */
export function MobileStickyCta({ c, biz, lang }: { c: MarketingCopy; biz: BusinessConfig; lang: Lang }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden" data-testid="mobile-sticky-cta">
      <div className="flex gap-2">
        <Link href="/create-preview" className={btn("primary", "lg", "flex-1 px-4")}>{c.mobileCta.primary}</Link>
        {biz.whatsapp ? (
          <a href={whatsappLink(biz.whatsapp, lang)} target="_blank" rel="noopener noreferrer" aria-label={c.mobileCta.whatsapp} className={btn("outline", "lg", "w-12 px-0")}>
            <MessageCircle aria-hidden />
          </a>
        ) : biz.phone ? (
          <a href={`tel:${biz.phone.replace(/[^\d+]/g, "")}`} aria-label={c.mobileCta.call} className={btn("outline", "lg", "w-12 px-0")}>
            <Phone aria-hidden />
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function MarketingFooter({ c, lang, biz }: { c: MarketingCopy; lang: Lang; biz: BusinessConfig }) {
  const f = c.footer;
  const cols: { title: string; links: { href: string; label: string }[] }[] = [
    {
      title: f.product,
      links: [
        ...c.nav.productItems.slice(0, 4).map(({ href, label }) => ({ href, label })),
        { href: "/how-it-works", label: f.howItWorks },
        { href: "/website-designs", label: f.designs },
        { href: "/create-preview", label: f.createPreview },
        { href: "/pricing", label: f.pricing },
      ],
    },
    { title: f.solutions, links: c.nav.solutionItems.map(({ href, label }) => ({ href, label })) },
    {
      title: f.resources,
      links: [...c.nav.resourceItems.map(({ href, label }) => ({ href, label })), { href: "/demo", label: f.demo }],
    },
    {
      title: f.legal,
      links: [
        { href: "/privacy", label: f.privacy },
        { href: "/terms", label: f.terms },
        { href: "/disclaimer", label: f.disclaimer },
        { href: "/login", label: f.signIn },
      ],
    },
  ];
  return (
    <footer className="bg-deep-900 pb-24 text-white sm:pb-0">
      <Container className="grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm space-y-5">
          <Logo inverted />
          <p className="text-sm leading-relaxed text-white/65">{f.tagline}</p>
          {(biz.email || biz.phone || biz.address || biz.legalName) && (
            <address className="space-y-1 text-sm not-italic text-white/75">
              {biz.legalName && <p className="font-medium text-white">{biz.legalName}</p>}
              {biz.address && <p>{biz.address}</p>}
              {biz.phone && <p><a className="hover:text-white" href={`tel:${biz.phone.replace(/[^\d+]/g, "")}`}>{biz.phone}</a></p>}
              {biz.email && <p><a className="hover:text-white" href={`mailto:${biz.email}`}>{biz.email}</a></p>}
              {biz.supportHours && <p className="text-white/55">{biz.supportHours[lang]}</p>}
            </address>
          )}
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/50">{f.language}</span>
            <LangSwitch lang={lang} tone="dark" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime/90">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/70">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="transition-colors hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="space-y-2 py-7 text-xs leading-relaxed text-white/50">
          <p className="max-w-4xl" data-testid="footer-disclaimer">{f.privateService}</p>
          <p>{f.demoNote}</p>
          <p>© {new Date().getFullYear()} {biz.legalName ?? biz.companyName}</p>
        </Container>
      </div>
    </footer>
  );
}
