import { cn } from "@/lib/utils";

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 64 64" className="size-8" aria-hidden>
        <rect width="64" height="64" rx="14" fill="#087F72" />
        <path d="M14 40c8-10 28-10 36 0" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
        <rect x="28" y="13" width="8" height="22" rx="2" fill="#fff" />
        <rect x="21" y="20" width="22" height="8" rx="2" fill="#fff" />
        <rect x="12" y="44" width="40" height="5" rx="2.5" fill={inverted ? "#ffffff" : "#123047"} />
      </svg>
      <span className={cn("text-lg", inverted ? "text-white" : "text-secondary dark:text-foreground")}>
        Pharma<span className={inverted ? "text-teal-300" : "text-primary"}>Setu</span>
      </span>
    </span>
  );
}
