"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Shows a real pharmacy website design inside an iframe at a true device width (1280px desktop or 390px phone),
 * scaled to fit. Using a real viewport means the design's own responsive layout is what the visitor sees.
 */
export function ThemeFrame({ src, device, title, className }: { src: string; device: "desktop" | "mobile"; title: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setLoaded(false), [src]);
  const vw = device === "desktop" ? 1280 : 390;
  const vh = device === "desktop" ? 820 : 780;
  const outerW = device === "desktop" ? w : Math.min(w, 330);
  const scale = outerW ? outerW / vw : 0;
  return (
    <div ref={box} className={cn("w-full", className)}>
      <div className={cn("relative mx-auto overflow-hidden bg-white", device === "mobile" && "rounded-[1.7rem] ring-[7px] ring-[#1b2421]")} style={{ width: outerW || "100%", height: scale ? vh * scale : 400 }}>
        {scale > 0 && (
          <iframe
            title={title}
            src={src}
            onLoad={() => setLoaded(true)}
            className={cn("absolute left-0 top-0 origin-top-left border-0 transition-opacity duration-200", loaded ? "opacity-100" : "opacity-40")}
            style={{ width: vw, height: vh, transform: `scale(${scale})` }}
            data-testid="preview-frame"
          />
        )}
      </div>
    </div>
  );
}
