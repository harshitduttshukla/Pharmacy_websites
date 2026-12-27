"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { btn } from "./ui";

export interface NavItem {
  href: string;
  label: string;
  desc?: string;
}
export interface NavGroup {
  key: string;
  label: string;
  items: NavItem[];
}
export interface NavProps {
  lang: Lang;
  groups: NavGroup[];
  links: NavItem[];
  signIn: string;
  getStarted: string;
  openMenu: string;
  closeMenu: string;
}

function Dropdown({ group, open, onToggle, onClose }: { group: NavGroup; open: boolean; onToggle: () => void; onClose: () => void }) {
  const id = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusItem = (i: number) => panelRef.current?.querySelectorAll<HTMLAnchorElement>("a")[i]?.focus();

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          onClose();
          btnRef.current?.focus();
        }
      }}
    >
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open) onToggle();
            requestAnimationFrame(() => focusItem(0));
          }
        }}
        className={cn("inline-flex h-10 items-center gap-1 rounded-md px-3 text-[0.95rem] font-medium transition-colors", open ? "bg-site-soft text-site-ink" : "text-site-ink/80 hover:text-site-ink")}
      >
        {group.label}
        <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      <div
        ref={panelRef}
        id={id}
        hidden={!open}
        className="absolute left-1/2 top-[calc(100%+10px)] z-50 w-[340px] -translate-x-1/2 rounded-lg border border-site-line bg-white p-1.5 shadow-float"
        onKeyDown={(e) => {
          const links = Array.from(panelRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []);
          const i = links.indexOf(document.activeElement as HTMLAnchorElement);
          if (e.key === "ArrowDown") {
            e.preventDefault();
            links[(i + 1) % links.length]?.focus();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            links[(i - 1 + links.length) % links.length]?.focus();
          }
        }}
      >
        <ul>
          {group.items.map((it) => (
            <li key={it.href}>
              <Link href={it.href} onClick={onClose} className="group block rounded-md px-3 py-2.5 transition-colors hover:bg-site-soft focus-visible:bg-site-soft">
                <span className="block text-[0.95rem] font-medium text-site-ink group-hover:text-site-green">{it.label}</span>
                {it.desc && <span className="mt-0.5 block text-[0.85rem] text-site-muted">{it.desc}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function MarketingNav({ lang, groups, links, signIn, getStarted, openMenu, closeMenu }: NavProps) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(null), []);

  // Close menus on navigation.
  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  // Close desktop dropdowns on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Lock page scroll while the mobile menu is open; Escape closes it.
  useEffect(() => {
    if (!mobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobile(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobile]);

  return (
    <>
      <nav ref={navRef} aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
        {groups.slice(0, 2).map((g) => (
          <Dropdown key={g.key} group={g} open={open === g.key} onToggle={() => setOpen((o) => (o === g.key ? null : g.key))} onClose={close} />
        ))}
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className={cn("inline-flex h-10 items-center rounded-md px-3 text-[0.95rem] font-medium transition-colors", pathname === l.href ? "text-forest" : "text-ink/75 hover:text-ink")}>
            {l.label}
          </Link>
        ))}
        {groups.slice(2).map((g) => (
          <Dropdown key={g.key} group={g} open={open === g.key} onToggle={() => setOpen((o) => (o === g.key ? null : g.key))} onClose={close} />
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <LangSwitch lang={lang} plain className="mr-1 hidden sm:inline-flex" />
        <Link href="/login" className="hidden h-10 items-center rounded-md px-3 text-[0.95rem] font-medium text-site-ink/80 hover:text-site-ink lg:inline-flex">
          {signIn}
        </Link>
        <Link href="/create-preview" className={btn("primary", "md", "hidden sm:inline-flex")} data-testid="nav-get-started">
          {getStarted}
        </Link>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md text-site-ink hover:bg-site-soft lg:hidden"
          aria-label={mobile ? closeMenu : openMenu}
          aria-expanded={mobile}
          aria-controls="mobile-menu"
          onClick={() => setMobile((m) => !m)}
          data-testid="mobile-menu-button"
        >
          {mobile ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Portalled to <body>: the sticky header uses backdrop-filter, which would otherwise become the
          containing block of this fixed panel and collapse it to the header's height. */}
      {mobile &&
        createPortal(
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-50 overflow-y-auto bg-white lg:hidden"
          data-testid="mobile-menu"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setMobile(false); // also closes for same-page anchors
          }}
        >
          <div className="flex min-h-full flex-col px-5 pb-8 pt-2">
            <nav aria-label="Mobile" className="divide-y divide-line">
              {groups.map((g) => (
                <details key={g.key} className="group py-1" open={g.key === "product"}>
                  <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-lg font-medium text-site-ink [&::-webkit-details-marker]:hidden">
                    {g.label}
                    <ChevronDown className="size-5 text-sage transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <ul className="pb-3">
                    {g.items.map((it) => (
                      <li key={it.href}>
                        <Link href={it.href} className="block rounded-md px-1 py-2.5 text-[0.98rem] text-site-ink/80 active:bg-site-soft">
                          {it.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block py-4 text-lg font-medium text-site-ink">
                  {l.label}
                </Link>
              ))}
              <Link href="/login" className="block py-4 text-lg font-medium text-site-ink">
                {signIn}
              </Link>
            </nav>
            <div className="mt-auto space-y-4 pt-8">
              <LangSwitch lang={lang} plain />
              <Link href="/create-preview" className={btn("primary", "lg", "w-full")}>
                {getStarted}
              </Link>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}

export function NavLogo() {
  return (
    <Link href="/" aria-label="PharmaSetu home" className="mr-4 shrink-0 rounded-lg">
      <Logo />
    </Link>
  );
}
