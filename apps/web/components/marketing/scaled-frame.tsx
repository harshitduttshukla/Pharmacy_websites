"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Draws its children at a fixed "design width" (e.g. a 1120px desktop page or a 375px phone) and scales the
 * result down to fit the container, like a real screenshot — but live, so text stays crisp and editable.
 */
export function ScaledFrame({ width, children, className, label, aspect }: { width: number; children: React.ReactNode; className?: string; label?: string; /** Fixed crop, e.g. "16 / 10". Avoids layout shift. */ aspect?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const update = () => {
      const s = Math.min(1, o.clientWidth / width);
      setScale(s);
      setHeight(i.offsetHeight * s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={outer} className={cn("relative w-full overflow-hidden", className)} style={aspect ? { aspectRatio: aspect } : { height }} role="img" aria-label={label}>
      <div
        ref={inner}
        aria-hidden
        inert
        className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
        style={{ width, transform: `scale(${scale || 0.0001})`, opacity: scale ? 1 : 0 }}
      >
        {children}
      </div>
    </div>
  );
}
