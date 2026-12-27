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
    <div className="grid gap-6 lg:grid-cols-[300px_1fr] lg:gap-8" data-testid="dashboard-showcase">
      <div role="tablist" aria-orientation="vertical" aria-label="Dashboard screens" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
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
              "group shrink-0 rounded-2xl px-4 py-3 text-left transition lg:shrink",
              n === i ? "bg-white shadow-card ring-1 ring-forest/25" : "hover:bg-white/70",
            )}
          >
            <span className="flex items-center gap-3">
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums", n === i ? "bg-forest text-white" : "bg-white text-sage ring-1 ring-line")}>{n + 1}</span>
              <span className="whitespace-nowrap font-semibold text-ink lg:whitespace-normal">{s.t}</span>
            </span>
            <span className={cn("mt-1.5 hidden pl-10 text-sm leading-relaxed text-sage", n === i && "lg:block")}>{s.d}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="dash-panel" aria-labelledby={`dash-tab-${cur.k}`} className="min-w-0">
        <figure className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-float">
          <div className="flex h-9 items-center gap-1.5 border-b border-black/5 bg-[#f3f5f1] px-3">
            <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
            <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
            <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
            <span className="ml-3 truncate rounded-md bg-white px-2 py-0.5 text-[0.7rem] text-sage">PharmaSetu · Owner dashboard</span>
          </div>
          <Image key={cur.img} src={cur.img} alt={`${cur.t}: ${cur.d}`} width={2040} height={1290} sizes="(min-width: 1024px) 860px, 94vw" className="block h-auto w-full" />
        </figure>
        <p className="mt-3 text-sm text-sage lg:hidden">{cur.d}</p>
        <p className="mt-2 text-xs text-sage">{demo}</p>
      </div>
    </div>
  );
}
