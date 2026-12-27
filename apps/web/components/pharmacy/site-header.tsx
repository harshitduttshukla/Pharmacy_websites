"use client";

import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Dict, Lang } from "@/lib/i18n";
import { cn, telHref } from "@/lib/utils";
import { LangSwitch } from "./lang-switch";

export function SiteHeader({ slug, name, logoUrl, phone, lang, t, hasPriceList }: { slug: string; name: string; logoUrl: string | null; phone: string | null; lang: Lang; t: Dict; hasPriceList: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const base = `/p/${slug}`;
  const links = [
    { href: base, label: t.home },
    { href: `${base}/medicines`, label: t.medicines },
    { href: `${base}/licences`, label: t.licences },
    { href: `${base}/pharmacists`, label: t.pharmacists },
    ...(hasPriceList ? [{ href: `${base}/price-list`, label: t.priceList }] : [{ href: `${base}/price-list`, label: t.priceList }]),
    { href: `${base}/contact`, label: t.contact },
  ];
  const active = (href: string) => (href === base ? pathname === base : pathname.startsWith(href));
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href={base} className="flex min-w-0 items-center gap-2.5">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="" width={40} height={40} className="size-10 rounded-lg object-cover" />
          ) : (
            <span className="brand-bg grid size-10 place-items-center rounded-lg font-bold text-white">{name.slice(0, 1)}</span>
          )}
          <span className="truncate text-base font-semibold text-[var(--brand-2)] sm:text-lg">{name}</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-md px-3 py-2 text-sm font-medium transition-colors", active(l.href) ? "brand-text bg-[color-mix(in_srgb,var(--brand)_10%,white)]" : "text-slate-600 hover:text-slate-900")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch lang={lang} className="hidden sm:inline-flex" />
          {phone && (
            <a href={telHref(phone)} className="brand-bg hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white sm:inline-flex">
              <Phone className="size-4" /> {t.callNow}
            </a>
          )}
          <button className="rounded-md p-2 lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t bg-white px-4 pb-4 pt-2 lg:hidden" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={cn("block rounded-md px-3 py-2.5 text-sm font-medium", active(l.href) ? "brand-text bg-slate-50" : "text-slate-700")}>
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex items-center justify-between gap-2 px-3">
            <LangSwitch lang={lang} />
            {phone && (
              <a href={telHref(phone)} className="brand-bg inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white">
                <Phone className="size-4" /> {t.callNow}
              </a>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
