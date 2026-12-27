import { BadgeCheck, Building2, CheckCircle2, FileSpreadsheet, Globe, Pill, QrCode, Send, Users } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/variants";
import type { MarketingContent } from "@/lib/marketing-content";
import { cn } from "@/lib/utils";

const ICONS = { globe: Globe, pill: Pill, send: Send, sheet: FileSpreadsheet, badge: BadgeCheck, qr: QrCode, hospital: Building2, users: Users, check: CheckCircle2 } as const;

export function Section({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={cn("mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24", className)}>{children}</section>;
}

export function SectionHeading({ title, sub, center }: { title: string; sub?: string; center?: boolean }) {
  return (
    <div className={cn("mb-10 max-w-3xl", center && "mx-auto text-center")}>
      <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h2>
      {sub && <p className="mt-3 text-base text-muted-foreground sm:text-lg">{sub}</p>}
    </div>
  );
}

export function PageHero({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="border-b bg-gradient-to-b from-accent/60 to-background">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

export function FeatureGrid({ c }: { c: MarketingContent }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {c.features.map((f) => {
        const Icon = ICONS[f.icon as keyof typeof ICONS] ?? CheckCircle2;
        return (
          <div key={f.t} className="rounded-2xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
            <span className="inline-flex rounded-xl bg-accent p-2.5 text-primary"><Icon className="size-5" aria-hidden /></span>
            <h3 className="mt-4 font-semibold">{f.t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
          </div>
        );
      })}
    </div>
  );
}

export function Steps({ c }: { c: MarketingContent }) {
  return (
    <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {c.how.steps.map((s, i) => (
        <li key={s.t} className="relative rounded-2xl border bg-card p-6">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span>
          <h3 className="mt-4 font-semibold">{s.t}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
        </li>
      ))}
    </ol>
  );
}

export function CtaBand({ c }: { c: MarketingContent }) {
  return (
    <section className="bg-secondary">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">{c.cta.title}</h2>
          <p className="mt-2 text-white/75">{c.cta.sub}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact" className={buttonVariants({ size: "lg", className: "bg-white text-secondary hover:bg-white/90" })}>{c.cta.primary}</Link>
          <Link href="/demo" className={buttonVariants({ size: "lg", variant: "outline", className: "border-white/40 bg-transparent text-white hover:bg-white/10" })}>{c.cta.secondary}</Link>
        </div>
      </div>
    </section>
  );
}

/** An HTML/CSS illustration of the product (no screenshots of real data). */
export function ProductMock() {
  return (
    <div className="relative" aria-hidden>
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-tr from-primary/20 via-accent to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border bg-card shadow-2xl">
        <div className="flex items-center gap-1.5 border-b bg-muted/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-red-400" /><span className="size-2.5 rounded-full bg-amber-400" /><span className="size-2.5 rounded-full bg-green-400" />
          <span className="ml-3 rounded bg-card px-2 py-0.5 text-[10px] text-muted-foreground">…/p/your-pharmacy</span>
        </div>
        <div className="bg-gradient-to-br from-primary to-secondary px-5 py-6 text-white">
          <p className="text-[11px] uppercase tracking-wider opacity-75">Demo Medical Store · Lucknow</p>
          <p className="mt-1 text-lg font-semibold">Medicine availability</p>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/95 px-3 py-2 text-xs text-slate-500">Search paracetamol, ORS, vitamin C…</div>
        </div>
        <div className="space-y-2 p-4">
          <div className="rounded-md bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">✓ Stock list updated 2 days ago</div>
          {[["Paracetamol 500 mg Tablet", "₹25.00", "In stock", "bg-emerald-100 text-emerald-800"], ["ORS Sachet 21.8 g", "₹22.00", "In stock", "bg-emerald-100 text-emerald-800"], ["Cetirizine 10 mg Tablet", "₹35.00", "Low stock", "bg-amber-100 text-amber-800"], ["Digital Thermometer", "₹249.00", "Out of stock", "bg-slate-100 text-slate-600"]].map(([n, p, a, cls]) => (
            <div key={n} className="flex items-center justify-between rounded-lg border px-3 py-2">
              <div><p className="text-xs font-medium">{n}</p><p className="text-[10px] text-muted-foreground">MRP {p}</p></div>
              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", cls)}>{a}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-6 -left-6 hidden w-44 rounded-xl border bg-card p-3 shadow-xl sm:block">
        <p className="text-[10px] font-medium text-muted-foreground">Licence (Form 20)</p>
        <p className="font-mono text-xs">DEMO-UP-20-0001</p>
        <p className="mt-2 text-[10px] font-medium text-muted-foreground">Pharmacist</p>
        <p className="text-xs">Reg. DEMO-PHARM-0001</p>
      </div>
    </div>
  );
}
