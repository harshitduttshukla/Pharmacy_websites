"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { MarketingCopy } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";
import { btn, DemoTag } from "./ui";

const SHOTS: Record<string, { src: string; url: string; alt: string }> = {
  website: { src: "/marketing/screens/site-desktop.png", url: "/p/aarogya-medical-store", alt: "Public website of the fictional demo pharmacy" },
  dashboard: { src: "/marketing/screens/dashboard.png", url: "/dashboard", alt: "Owner dashboard with stock summary of the demo pharmacy" },
  import: { src: "/marketing/screens/import-preview.png", url: "/dashboard/import", alt: "Excel import preview showing new items, updates and errors" },
  qr: { src: "/marketing/screens/qr-dashboard.png", url: "/dashboard/qr", alt: "QR code and poster download page in the dashboard" },
  hospital: { src: "/marketing/screens/hospital-prices.png", url: "/p/citycare-hospital-pharmacy/price-list", alt: "Hospital pharmacy price list with MRP, PTR and PTC" },
};

type Tab = MarketingCopy["tour"]["tabs"][number];

export function ProductTour({ tabs, demoLabel }: { tabs: Tab[]; demoLabel: string }) {
  const [active, setActive] = useState(tabs[0].key);
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = tabs.findIndex((t) => t.key === active);
  const tab = tabs[idx];
  const shot = SHOTS[tab.key];
  const isDownload = tab.href.endsWith(".pdf");

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const j = e.key === "Home" ? 0 : tabs.length - 1;
      setActive(tabs[j].key);
      refs.current[j]?.focus();
      return;
    }
    if (!n) return;
    e.preventDefault();
    const j = (i + n + tabs.length) % tabs.length;
    setActive(tabs[j].key);
    refs.current[j]?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr] lg:gap-12">
      <div role="tablist" aria-orientation="vertical" aria-label="Product tour" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0" data-testid="product-tour-tabs">
        {tabs.map((t, i) => {
          const on = t.key === active;
          return (
            <button
              key={t.key}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`${base}-tab-${t.key}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${base}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(t.key)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn(
                "group relative shrink-0 rounded-2xl px-4 py-3 text-left transition-colors lg:px-5 lg:py-4",
                on ? "bg-deep text-white shadow-card" : "bg-white text-ink ring-1 ring-line hover:ring-forest/30",
              )}
            >
              <span className="flex items-center gap-3">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums", on ? "bg-lime text-deep" : "bg-ivory text-forest")}>{i + 1}</span>
                <span className="whitespace-nowrap text-[0.95rem] font-semibold lg:whitespace-normal">{t.label}</span>
              </span>
              <span className={cn("mt-2 hidden pl-10 text-sm leading-snug lg:block", on ? "text-white/70" : "text-sage")}>{on ? t.title : null}</span>
            </button>
          );
        })}
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${tab.key}`} className="min-w-0" data-testid="product-tour-panel">
        <div key={tab.key} className="tour-panel">
          <figure className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-float">
            <div className="flex h-8 items-center gap-1.5 border-b border-black/5 bg-[#f3f5f1] px-3">
              <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
              <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
              <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
              <span className="ml-3 truncate rounded-md bg-white px-2 py-0.5 text-[0.65rem] text-sage">{shot.url}</span>
              <DemoTag className="ml-auto hidden sm:inline-flex">{demoLabel}</DemoTag>
            </div>
            <Image src={shot.src} alt={shot.alt} width={1920} height={1200} sizes="(min-width: 1024px) 820px, 92vw" className="block h-auto w-full" />
          </figure>
          <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">{tab.title}</h3>
              <p className="mt-2 max-w-2xl text-sage">{tab.desc}</p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink">
                {tab.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-1.5">
                    <Check className="size-4 text-forest" aria-hidden /> {b}
                  </li>
                ))}
              </ul>
            </div>
            {isDownload ? (
              <a href={tab.href} download className={btn("outline", "md")} data-testid="tour-cta">
                {tab.cta}
              </a>
            ) : (
              <Link href={tab.href} className={btn("outline", "md")} data-testid="tour-cta">
                {tab.cta}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
