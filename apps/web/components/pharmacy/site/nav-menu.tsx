"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/** Portals render under <body>, outside the themed wrapper: copy the brand colours across. */
function useBrand(open: boolean) {
  const ref = useRef<HTMLButtonElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  useEffect(() => {
    if (!open || !ref.current) return;
    const cs = getComputedStyle(ref.current);
    setStyle({ "--brand": cs.getPropertyValue("--brand"), "--brand-2": cs.getPropertyValue("--brand-2") } as React.CSSProperties);
  }, [open]);
  return { ref, style };
}

/** Mobile navigation for every pharmacy theme. Portalled so sticky/blurred headers cannot clip it. */
export function MobileMenu({ links, label, tone = "light", footer }: { links: { href: string; label: string; active?: boolean }[]; label: string; tone?: "light" | "dark"; footer?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const brand = useBrand(open);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button ref={brand.ref} type="button" className={cn("grid size-10 place-items-center rounded-md lg:hidden", tone === "dark" ? "text-white hover:bg-white/10" : "text-current hover:bg-black/5")} onClick={() => setOpen(true)} aria-expanded={open} aria-label={label} data-testid="site-menu-button">
        <Menu className="size-5" />
      </button>
      {mounted && open &&
        createPortal(
          <div style={brand.style} className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label={label}>
            <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => setOpen(false)} />
            <nav className="absolute inset-y-0 right-0 flex w-[min(20rem,86vw)] flex-col bg-white p-5 text-slate-800 shadow-2xl" data-testid="site-mobile-menu">
              <button type="button" className="mb-4 ml-auto grid size-10 place-items-center rounded-md hover:bg-slate-100" onClick={() => setOpen(false)} aria-label="Close">
                <X className="size-5" />
              </button>
              {links.map((l) => (
                <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)} className={cn("rounded-lg px-3 py-3 text-base font-medium", l.active ? "bg-[color-mix(in_srgb,var(--brand)_10%,white)] text-[var(--brand)]" : "hover:bg-slate-50")}>
                  {l.label}
                </Link>
              ))}
              {footer && <div className="mt-auto border-t pt-4">{footer}</div>}
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}

/** Mobile filter drawer for the medicine catalogue. The form itself is rendered by the server page. */
export function FilterDrawer({ label, close, children, count }: { label: string; close: string; children: React.ReactNode; count?: number }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const brand = useBrand(open);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button ref={brand.ref} type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 lg:hidden" data-testid="filter-drawer-button" aria-expanded={open}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 6h16M7 12h10M10 18h4" /></svg>
        {label}
        {count ? <span className="grid size-5 place-items-center rounded-full bg-[var(--brand)] text-[11px] text-white">{count}</span> : null}
      </button>
      {mounted && open &&
        createPortal(
          <div style={brand.style} className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label={label}>
            <button type="button" className="absolute inset-0 bg-black/40" aria-label={close} onClick={() => setOpen(false)} />
            <div className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-2xl bg-white p-5 text-slate-800 shadow-2xl" data-testid="filter-drawer">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-base font-semibold">{label}</p>
                <button type="button" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-md hover:bg-slate-100" aria-label={close}><X className="size-5" /></button>
              </div>
              {children}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
