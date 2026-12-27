import Image from "next/image";
import { cn } from "@/lib/utils";
import type { SiteModel } from "./model";

/**
 * A store photo (cover, gallery, category tile). Photos served by this site (static files and owner uploads under
 * /uploads) go through the image optimiser, so phones download a small resized WebP instead of the original.
 * SVGs and photos on another host (e.g. an S3 bucket) are shown as they are.
 */
export function StoreImage({ src, alt, sizes, priority, className, width = 1536, height = 1024 }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string; width?: number; height?: number }) {
  const local = src.startsWith("/") && !src.startsWith("//") && !/\.svg(?:$|\?)/i.test(src);
  if (!local) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} loading={priority ? undefined : "lazy"} fetchPriority={priority ? "high" : undefined} />;
  }
  return <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={className} />;
}

export function Logo({ m, className }: { m: Pick<SiteModel, "logoUrl" | "name">; className?: string }) {
  if (m.logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={m.logoUrl} alt="" width={48} height={48} className={cn("shrink-0 object-cover", className)} />;
  }
  return <span className={cn("grid shrink-0 place-items-center bg-[var(--brand)] font-bold text-white", className)} aria-hidden>{m.name.slice(0, 1)}</span>;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Today's opening hours in India time, e.g. "8:00 AM – 10:00 PM". */
export function todayHours(m: Pick<SiteModel, "hours" | "t">) {
  const ist = new Date(Date.now() + 5.5 * 3600_000);
  const day = DAYS[ist.getUTCDay()];
  const h = m.hours.find((x) => x.day === day);
  if (!h) return null;
  if (h.closed || !h.open) return m.t.closed;
  if (h.open === "00:00" && h.close === "23:59") return "24 × 7";
  return `${fmt(h.open)} – ${fmt(h.close)}`;
}

function fmt(t: string | null) {
  if (!t) return "";
  const [hh, mm] = t.split(":").map(Number);
  return `${((hh! + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh! >= 12 ? "PM" : "AM"}`;
}

/** Consecutive days with the same hours, e.g. [["Mon – Sat", "8:00 AM – 10:00 PM"], ["Sun", "9:00 AM – 2:00 PM"]]. */
export function groupedHours(m: Pick<SiteModel, "hours" | "t" | "lang">) {
  const HI: Record<string, string> = { Mon: "सोम", Tue: "मंगल", Wed: "बुध", Thu: "गुरु", Fri: "शुक्र", Sat: "शनि", Sun: "रवि" };
  const day = (d: string) => (m.lang === "hi" ? HI[d] ?? d : d);
  const text = (h: SiteModel["hours"][number]) => (h.closed || !h.open ? m.t.closed : h.open === "00:00" && h.close === "23:59" ? "24 × 7" : `${fmt(h.open)} – ${fmt(h.close)}`);
  const out: { days: string; hours: string; list: string[] }[] = [];
  for (const h of m.hours) {
    const v = text(h);
    const last = out[out.length - 1];
    if (last && last.hours === v) last.list.push(h.day);
    else out.push({ days: "", hours: v, list: [h.day] });
  }
  return out.map((g) => ({ days: g.list.length > 1 ? `${day(g.list[0]!)} – ${day(g.list[g.list.length - 1]!)}` : day(g.list[0]!), hours: g.hours, includesToday: g.list.includes(todayKey()) }));
}

export function todayKey() {
  return DAYS[new Date(Date.now() + 5.5 * 3600_000).getUTCDay()]!;
}
