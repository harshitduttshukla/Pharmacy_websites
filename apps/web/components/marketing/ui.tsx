import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Marketing-site primitives (V5). One typeface (DM Sans via `.site`), weights 400–600, 6–8px radii, borders instead of
 * shadows, no eyebrow labels, no pills, no glow.
 */

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("wrap", className)}>{children}</div>;
}

/** Kept for call sites that still pass one; V5 removes the small uppercase label above headings, so it renders nothing. */
export function Eyebrow(_: { children?: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return null;
}

export function H2({ children, className, tone = "light", id }: { children: React.ReactNode; className?: string; tone?: "light" | "dark"; id?: string }) {
  return (
    <h2 id={id} className={cn("text-balance text-[1.75rem] font-semibold leading-tight sm:text-[2.125rem]", tone === "dark" ? "text-white" : "text-site-ink", className)}>
      {children}
    </h2>
  );
}

export function Lead({ children, className, tone = "light" }: { children: React.ReactNode; className?: string; tone?: "light" | "dark" }) {
  return <p className={cn("text-base leading-relaxed sm:text-[1.0625rem]", tone === "dark" ? "text-white/80" : "text-site-muted", className)}>{children}</p>;
}

type BtnVariant = "primary" | "lime" | "outline" | "outline-dark" | "ghost";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-site-green text-white hover:bg-forest-600",
  /** The light button used on the solid green band (the name is historical). */
  lime: "bg-white text-site-green hover:bg-site-soft",
  outline: "border border-site-line bg-white text-site-ink hover:border-site-ink/30 hover:bg-site-soft",
  "outline-dark": "border border-white/40 text-white hover:border-white/70 hover:bg-white/5",
  ghost: "text-site-ink hover:bg-site-soft",
};
export function btn(variant: BtnVariant = "primary", size: "md" | "lg" = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-green disabled:opacity-60 [&_svg]:size-4",
    size === "lg" ? "h-11 px-5 text-[0.95rem]" : "h-10 px-4 text-sm",
    BTN[variant],
    className,
  );
}

export function ArrowLink({ href, children, tone = "light", className }: { href: string; children: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <Link href={href} className={cn("inline-block py-0.5 text-[0.95rem] font-medium underline-offset-4 hover:underline", tone === "dark" ? "text-white" : "text-site-green", className)}>
      {children}
      <ArrowRight className="ml-1 inline size-4 align-[-3px]" aria-hidden />
    </Link>
  );
}

/** Small plain note used on every visual that shows fictional demo data. */
export function DemoTag({ children, tone = "light", className }: { children: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return <span className={cn("text-xs", tone === "dark" ? "text-white/70" : "text-site-muted", className)}>{children}</span>;
}

/** Real application screenshot with a thin border. */
export function BrowserShot({ src, alt, url, className, priority, sizes = "(min-width: 1024px) 720px, 92vw" }: { src: string; alt: string; url?: string; className?: string; priority?: boolean; sizes?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-lg border border-site-line bg-white", className)}>
      {url && <div className="truncate border-b border-site-line bg-site-soft px-3 py-1.5 text-xs text-site-muted">{url}</div>}
      <Image src={src} alt={alt} width={1920} height={1200} sizes={sizes} priority={priority} className="block h-auto w-full" />
    </figure>
  );
}

export function SectionTitle({ title, sub, tone = "light", align = "left", className, id }: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode; tone?: "light" | "dark"; align?: "left" | "center"; className?: string; id?: string }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <H2 tone={tone} id={id}>{title}</H2>
      {sub && <Lead tone={tone} className="mt-3">{sub}</Lead>}
    </div>
  );
}
