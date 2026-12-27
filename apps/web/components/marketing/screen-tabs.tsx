"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Step {
  k: string;
  t: string;
  d: string;
  img: string;
}

/** Large, readable dashboard screenshots with a step list. Keyboard: arrow keys move between steps. */
export function ScreenTabs({ steps, demo }: { steps: Step[]; demo: string }) {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (n: number) => {
    const next = (n + steps.length) % steps.length;
    setI(next);
    refs.current[next]?.focus();
  };
  const cur = steps[i]!;
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-10" data-testid="dashboard-showcase">
      <div role="tablist" aria-orientation="vertical" aria-label="Dashboard screens" className="-mx-5 flex gap-2 overflow-x-auto px-5 lg:gap-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {steps.map((s, n) => (
          <button
            key={s.k}
            ref={(el) => {
              refs.current[n] = el;
            }}
            role="tab"
            id={`dash-tab-${s.k}`}
            aria-selected={n === i}
            aria-controls="dash-panel"
            tabIndex={n === i ? 0 : -1}
            onClick={() => setI(n)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowRight") (e.preventDefault(), go(n + 1));
              if (e.key === "ArrowUp" || e.key === "ArrowLeft") (e.preventDefault(), go(n - 1));
            }}
            className={cn(
              "shrink-0 rounded-md border px-3.5 py-2.5 text-left transition-colors lg:shrink lg:rounded-none lg:border-0 lg:border-l-2 lg:px-4",
              n === i ? "border-site-green bg-white lg:bg-transparent" : "border-site-line bg-white hover:border-site-ink/30 lg:border-transparent lg:bg-transparent",
            )}
          >
            <span className="flex items-center gap-3">
              <span className="text-sm tabular-nums text-site-muted">{n + 1}.</span>
              <span className={cn("whitespace-nowrap lg:whitespace-normal", n === i ? "font-semibold text-site-ink" : "font-medium text-site-ink/80")}>{s.t}</span>
            </span>
            <span className={cn("mt-1 hidden pl-6 text-sm leading-relaxed text-site-muted", n === i && "lg:block")}>{s.d}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="dash-panel" aria-labelledby={`dash-tab-${cur.k}`} className="min-w-0">
        <figure className="overflow-hidden rounded-lg border border-site-line bg-white">
          <Image key={cur.img} src={cur.img} alt={`${cur.t}: ${cur.d}`} width={2040} height={1290} sizes="(min-width: 1024px) 860px, 94vw" className="block h-auto w-full" />
        </figure>
        <p className="mt-3 text-sm text-site-muted lg:hidden">{cur.d}</p>
        <p className="mt-2 text-xs text-site-muted">{demo}</p>
      </div>
    </div>
  );
}
