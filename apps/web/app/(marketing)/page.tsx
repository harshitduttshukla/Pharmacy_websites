import { ArrowRight, Building2, Check, ChevronDown, Info, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FeatureGrid, ProductMock, Section, SectionHeading, Steps } from "@/components/marketing/sections";
import { JsonLd } from "@/components/pharmacy/json-ld";
import { buttonVariants } from "@/components/ui/variants";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: "PharmaSetu — Pharmacy websites & weekly stock disclosure for Uttar Pradesh" },
  description: "Give your medical store or hospital pharmacy a professional website with licence details, registered pharmacist information, a weekly medicine availability list and a counter QR code.",
  alternates: { canonical: "/" },
  openGraph: { title: "PharmaSetu", description: "Pharmacy websites & weekly stock disclosure for Uttar Pradesh", url: "/", type: "website", siteName: "PharmaSetu" },
};

export default async function Home() {
  const lang = await getLang();
  const c = marketing[lang];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: "PharmaSetu", applicationCategory: "BusinessApplication", operatingSystem: "Web", url: SITE_URL, description: c.hero.sub }} />
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-accent/70 via-background to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-primary"><ShieldCheck className="size-3.5" />{c.hero.eyebrow}</p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl" data-testid="hero-title">{c.hero.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">{c.hero.sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className={buttonVariants({ size: "lg" })}>{c.hero.primary} <ArrowRight /></Link>
              <Link href="/demo" className={buttonVariants({ size: "lg", variant: "outline" })}>{c.hero.secondary}</Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {c.hero.points.map((p) => <li key={p} className="flex items-center gap-1.5"><Check className="size-4 text-primary" />{p}</li>)}
            </ul>
          </div>
          <ProductMock />
        </div>
      </section>

      <div className="border-b bg-card">
        <dl className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {c.strip.map((s) => <div key={s.k}><dt className="text-lg font-semibold text-primary">{s.k}</dt><dd className="text-sm text-muted-foreground">{s.v}</dd></div>)}
        </dl>
      </div>

      <Section>
        <SectionHeading title={c.problem.title} />
        <div className="grid gap-5 md:grid-cols-3">
          {c.problem.items.map((p) => (
            <div key={p.t} className="rounded-2xl border-l-4 border-primary bg-card p-6 shadow-sm">
              <h3 className="font-semibold">{p.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="bg-muted/40">
        <Section>
          <SectionHeading title={c.featuresTitle} sub={c.featuresSub} center />
          <FeatureGrid c={c} />
        </Section>
      </div>

      <Section>
        <SectionHeading title={c.how.title} sub={c.how.sub} />
        <Steps c={c} />
      </Section>

      <div className="bg-secondary/5 dark:bg-muted/30">
        <Section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex rounded-xl bg-secondary p-2.5 text-white"><Building2 className="size-5" /></span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{c.hospital.title}</h2>
            <p className="mt-3 text-muted-foreground">{c.hospital.sub}</p>
            <ul className="mt-5 space-y-2 text-sm">{c.hospital.bullets.map((b) => <li key={b} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{b}</li>)}</ul>
          </div>
          <div className="overflow-hidden rounded-2xl border bg-card shadow-lg" aria-hidden>
            <table className="w-full text-sm">
              <thead className="bg-muted/70 text-left text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-2">Item (demo)</th><th className="px-4 py-2 text-right">MRP</th><th className="px-4 py-2 text-right">PTR</th><th className="px-4 py-2 text-right">PTC</th></tr></thead>
              <tbody className="divide-y">
                {[["Ceftriaxone 1 g Injection", "62.00", "41.20", "55.80"], ["IV Cannula 20G", "45.00", "27.50", "40.50"], ["Normal Saline 500 ml", "38.00", "24.10", "34.20"], ["Pulse Oximeter", "1,499.00", "980.00", "1,349.00"]].map(([n, m, r, c2]) => (
                  <tr key={n}><td className="px-4 py-2.5">{n}</td><td className="px-4 py-2.5 text-right tabular-nums">₹{m}</td><td className="px-4 py-2.5 text-right tabular-nums">₹{r}</td><td className="px-4 py-2.5 text-right tabular-nums">₹{c2}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">Illustrative fictional values</p>
          </div>
        </Section>
      </div>

      <Section>
        <div className="grid gap-6 rounded-3xl border bg-card p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="flex gap-4">
            <Info className="mt-1 size-6 shrink-0 text-primary" />
            <div>
              <h2 className="text-xl font-semibold">{c.regulatoryNote.title}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{c.regulatoryNote.body}</p>
            </div>
          </div>
          <Link href="/regulatory" className={buttonVariants({ variant: "outline" })}>{c.regulatoryNote.cta}</Link>
        </div>
      </Section>

      <div className="bg-muted/40">
        <Section className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{c.faqTitle}</h2>
            <Link href="/pricing" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">{c.pricingTeaser.cta} <ArrowRight className="size-4" /></Link>
          </div>
          <div className="divide-y rounded-2xl border bg-card">
            {c.faq.map((f) => (
              <details key={f.q} className="group px-6 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{f.q}<ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" /></summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <CtaBand c={c} />
    </>
  );
}
