import { cn } from "@/lib/utils";

/**
 * PharmaSetu mark — an original "setu" (bridge) drawing: an arch joining two banks with a
 * connection node above it, i.e. the pharmacy connected to its customers. Deliberately avoids
 * cross / Red Cross and any government insignia.
 */
export function LogoMark({ className, tone = "default" }: { className?: string; tone?: "default" | "inverted" }) {
  const tile = tone === "inverted" ? "#C9F36B" : "#075E45";
  const arch = tone === "inverted" ? "#102C25" : "#C9F36B";
  const deck = tone === "inverted" ? "#102C25" : "#FFFFFF";
  return (
    <svg viewBox="0 0 40 40" className={cn("size-8 shrink-0", className)} aria-hidden focusable="false">
      <rect width="40" height="40" rx="11" fill={tile} />
      <path d="M9.5 27c2.6-7.4 18.4-7.4 21 0" stroke={arch} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M15 22.4V27M25 22.4V27" stroke={deck} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M7 28h26" stroke={deck} strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="11.5" r="2.6" fill={deck} />
      <path d="M20 14.6v2.4" stroke={deck} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("font-display text-[1.15rem] font-bold tracking-tight", inverted ? "text-white" : "text-ink dark:text-foreground")}>
        Pharma<span className={inverted ? "text-lime" : "text-forest dark:text-primary"}>Setu</span>
      </span>
    </span>
  );
}
