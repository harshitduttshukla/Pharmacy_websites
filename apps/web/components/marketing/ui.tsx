import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Marketing-site primitives. Kept small and opinionated so every section shares one visual language. */

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-8", className)}>{children}</div>;
}

export function Eyebrow({ children, tone = "light", className }: { children: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.14em]", tone === "dark" ? "text-lime" : "text-forest", className)}>
      <span aria-hidden className={cn("h-px w-6", tone === "dark" ? "bg-lime/70" : "bg-forest/50")} />
      {children}
    </p>
  );
}

export function H2({ children, className, tone = "light", id }: { children: React.ReactNode; className?: string; tone?: "light" | "dark"; id?: string }) {
  return (
    <h2 id={id} className={cn("font-display text-[2rem] font-bold leading-[1.08] sm:text-[2.6rem]", tone === "dark" ? "text-white" : "text-ink", className)}>
      {children}
    </h2>
  );
}

export function Lead({ children, className, tone = "light" }: { children: React.ReactNode; className?: string; tone?: "light" | "dark" }) {
  return <p className={cn("text-[1.05rem] leading-relaxed sm:text-lg", tone === "dark" ? "text-white/75" : "text-sage", className)}>{children}</p>;
}

type BtnVariant = "primary" | "lime" | "outline" | "outline-dark" | "ghost";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-forest text-white hover:bg-forest-600 shadow-[0_1px_0_rgb(255_255_255/0.15)_inset,0_8px_20px_-10px_rgb(7_94_69/0.7)]",
  lime: "bg-lime text-deep hover:bg-[#d6f78a] shadow-[0_10px_30px_-12px_rgb(201_243_107/0.7)]",
  outline: "border border-ink/15 bg-white text-ink hover:border-ink/30 hover:bg-ivory",
  "outline-dark": "border border-white/25 text-white hover:border-white/50 hover:bg-white/5",
  ghost: "text-ink hover:bg-ink/5",
};
export function btn(variant: BtnVariant = "primary", size: "md" | "lg" = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:opacity-60 [&_svg]:size-4",
    size === "lg" ? "h-12 px-6 text-[0.95rem]" : "h-10 px-5 text-sm",
    BTN[variant],
    className,
  );
}

export function ArrowLink({ href, children, tone = "light", className }: { href: string; children: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline", tone === "dark" ? "text-lime" : "text-forest", className)}>
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Small label used on every visual that shows fictional demo data. */
export function DemoTag({ children, tone = "light", className }: { children: React.ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold", tone === "dark" ? "bg-white/10 text-white/80" : "bg-amber-50 text-amber-800 ring-1 ring-amber-200", className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-amber-400" />
      {children}
    </span>
  );
}

/** Real application screenshot inside a minimal browser frame. */
export function BrowserShot({ src, alt, url, className, priority, sizes = "(min-width: 1024px) 720px, 92vw" }: { src: string; alt: string; url?: string; className?: string; priority?: boolean; sizes?: string }) {
  return (
    <figure className={cn("overflow-hidden rounded-2xl border border-black/10 bg-white shadow-float", className)}>
      <div className="flex h-8 items-center gap-1.5 border-b border-black/5 bg-[#f3f5f1] px-3">
        <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
        <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
        <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
        {url && <span className="ml-3 truncate rounded-md bg-white px-2 py-0.5 text-[0.65rem] text-sage">{url}</span>}
      </div>
      <Image src={src} alt={alt} width={1920} height={1200} sizes={sizes} priority={priority} className="block h-auto w-full" />
    </figure>
  );
}

/** Real mobile screenshot inside a phone frame. */
export function PhoneShot({ src, alt, className, priority, sizes = "240px" }: { src: string; alt: string; className?: string; priority?: boolean; sizes?: string }) {
  return (
    <figure className={cn("rounded-[2.2rem] bg-deep-900 p-[7px] shadow-float ring-1 ring-white/10", className)}>
      <div className="relative overflow-hidden rounded-[1.8rem] bg-white">
        <span aria-hidden className="absolute left-1/2 top-2 z-10 h-[18px] w-20 -translate-x-1/2 rounded-full bg-deep-900" />
        <Image src={src} alt={alt} width={780} height={1688} sizes={sizes} priority={priority} className="block h-auto w-full" />
      </div>
    </figure>
  );
}

export function SectionTitle({ eyebrow, title, sub, tone = "light", align = "left", className, id }: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode; tone?: "light" | "dark"; align?: "left" | "center"; className?: string; id?: string }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow tone={tone} className={align === "center" ? "justify-center" : undefined}>{eyebrow}</Eyebrow>}
      <H2 tone={tone} id={id} className="mt-4">{title}</H2>
      {sub && <Lead tone={tone} className="mt-4">{sub}</Lead>}
    </div>
  );
}
