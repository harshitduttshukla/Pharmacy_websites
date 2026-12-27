import { ArrowRight, ChevronDown, CircleDashed, FileSpreadsheet } from "lucide-react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import type { BusinessConfig } from "@/lib/marketing/config";
import type { MarketingCopy } from "@/lib/marketing/content";
import { formatInr, PROPOSED_PLANS, pricingApproved } from "@/lib/marketing/pricing";
import { officialDocument } from "@/lib/marketing/regulatory";
import { cn } from "@/lib/utils";
import { WhatsAppButton } from "./chrome";
import { SampleImport } from "./sample-import";
import { ArrowLink, btn, Container, H2, Lead, SectionTitle } from "./ui";

/** Section rhythm shared by the marketing pages: border-separated bands, white or soft grey. */
export const SECTION = "border-t border-site-line py-16 sm:py-20";

/* ───────────────────── Regulatory information ───────────────────── */

export function RegulatorySection({ c }: { c: MarketingCopy }) {
  const r = c.reg;
  const official = officialDocument();
  return (
    <section id="regulatory" className={cn(SECTION, "bg-site-soft")} aria-labelledby="reg-title">
      <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <H2 id="reg-title">{r.title}</H2>
          <Lead className="mt-4">{r.intro}</Lead>
          <p className="mt-6 border-l-2 border-amber-500 pl-4 text-sm leading-relaxed text-site-muted" data-testid="regulatory-disclaimer">
            {r.disclaimer}
          </p>
          <div className="mt-6 flex flex-col items-start gap-3 text-sm">
            {official ? (
              <a href={official.url} target="_blank" rel="noopener noreferrer" className="font-medium text-site-green underline underline-offset-4">
                {r.officialLink}: {official.title}
              </a>
            ) : (
              <p className="inline-flex items-center gap-2 text-site-muted">
                <CircleDashed className="size-4" aria-hidden /> {r.officialPending}
              </p>
            )}
            <ArrowLink href="/regulatory">{r.sourcesLink}</ArrowLink>
            <ArrowLink href="/how-it-works">{r.howWeHelp}</ArrowLink>
          </div>
        </div>
        <div>
          <ol className="grid border-t border-site-line sm:grid-cols-2 sm:gap-x-8">
            {r.items.map((it) => (
              <li key={it.t} className="border-b border-site-line py-4">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold text-site-ink">{it.t}</span>
                  <span className="shrink-0 text-xs text-site-muted">{r.statusLabel}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-site-muted">{it.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <p className="text-sm font-semibold text-site-ink">{r.unclearTitle}</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-site-muted marker:text-site-muted">
              {r.unclear.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Excel section ─────────────────────────── */

export function ExcelSection({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  const x = c.excel;
  return (
    <section id="excel" className={cn(SECTION, "scroll-mt-20")} aria-labelledby="excel-title">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <SectionTitle title={x.title} sub={x.sub} id="excel-title" />
          <ol className="mt-8 border-t border-site-line">
            {x.flow.map((step, i) => (
              <li key={step} className="grid grid-cols-[2rem_1fr] border-b border-site-line py-3.5">
                <span className="text-sm tabular-nums text-site-muted">{i + 1}.</span>
                <span>
                  <span className="font-semibold text-site-ink">{step}</span>
                  <span className="block text-sm text-site-muted">{x.flowNotes[i]}</span>
                </span>
              </li>
            ))}
          </ol>
          <dl className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {x.points.map((p) => (
              <div key={p.t}>
                <dt className="font-semibold text-site-ink">{p.t}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-site-muted">{p.d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm text-site-muted">{x.integrationNote}</p>
          <a href="/samples/sample-inventory-50.xlsx" download className={btn("outline", "md", "mt-5")} data-testid="download-sample-excel">
            <FileSpreadsheet aria-hidden /> {x.download}
          </a>
        </div>
        <div className="lg:pt-1">
          <SampleImport x={x} lang={lang} />
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── How it works ─────────────────────────── */

export function HowSection({ c, compact }: { c: MarketingCopy; compact?: boolean }) {
  return (
    <section className={cn(compact ? "border-t border-site-line py-14" : SECTION)} aria-labelledby="how-title">
      <Container>
        <SectionTitle title={c.how.title} id="how-title" />
        <ol className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {c.how.steps.map((s, i) => (
            <li key={s.t} className="border-t border-site-line pt-4">
              <p className="text-sm tabular-nums text-site-muted">{i + 1}.</p>
              <p className="mt-1 text-lg font-semibold text-site-ink">{s.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-site-muted">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-2xl text-sm text-site-muted">{c.how.note}</p>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Pricing teaser ─────────────────────────── */

export function PricingTeaser({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  const p = c.pricingTeaser;
  const approved = pricingApproved();
  return (
    <section className={cn(SECTION, "bg-site-soft")} aria-labelledby="pt-title">
      <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionTitle title={p.title} sub={p.sub} id="pt-title" />
          {!approved && <p className="mt-4 text-sm font-medium text-amber-800">{p.previewBadge}</p>}
          <Link href="/pricing" className={btn("primary", "lg", "mt-7")}>
            {p.cta} <ArrowRight aria-hidden />
          </Link>
        </div>
        <div>
          <ul className="divide-y divide-site-line overflow-hidden rounded-lg border border-site-line bg-white">
            {PROPOSED_PLANS.map((plan) => (
              <li key={plan.key} className="flex items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-site-ink">{plan.name[lang]}</p>
                  <p className="text-sm text-site-muted">{plan.audience[lang]}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="text-xl font-semibold tabular-nums text-site-ink">{formatInr(plan.priceMonthlyInr)}</span>
                  <span className="ml-1 text-sm text-site-muted">{p.perYear}</span>
                  <span className="block text-xs text-site-muted">+ {formatInr(plan.setupFeeInr)} {p.setup}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-site-muted">{p.taxNote}</p>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Trust ─────────────────────────── */

export function TrustSection({ c, lang, biz }: { c: MarketingCopy; lang: Lang; biz: BusinessConfig }) {
  const t = c.trust;
  const f = biz.founder;
  return (
    <section className={SECTION} aria-labelledby="trust-title">
      <Container>
        <SectionTitle title={t.title} sub={t.sub} id="trust-title" />
        <div className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((it) => (
            <div key={it.t} className="border-t border-site-line pt-4">
              <p className="font-semibold text-site-ink">{it.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-site-muted">{it.d}</p>
            </div>
          ))}
        </div>
        {f && (
          <figure className="mt-10 grid gap-6 border-t border-site-line pt-8 sm:grid-cols-[auto_1fr]" data-testid="founder">
            {f.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- configured external URL; dimensions fixed
              <img src={f.photoUrl} alt={f.name} width={88} height={88} className="size-22 rounded-md object-cover" />
            ) : null}
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-site-ink">{t.founderTitle}</p>
              <blockquote className="mt-2 text-lg leading-relaxed text-site-ink">{f.bio[lang]}</blockquote>
              <figcaption className="mt-3 text-sm text-site-muted">
                <span className="font-medium text-site-ink">{f.name}</span>
                {f.role ? ` · ${f.role}` : ""}
              </figcaption>
            </div>
          </figure>
        )}
      </Container>
    </section>
  );
}

/* ─────────────────────────── FAQ ─────────────────────────── */

export function FaqList({ items, className }: { items: { q: string; a: string }[]; className?: string }) {
  return (
    <div className={cn("divide-y divide-site-line border-y border-site-line", className)} data-testid="faq-list">
      {items.map((it) => (
        <details key={it.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-site-ink hover:text-site-green [&::-webkit-details-marker]:hidden">
            {it.q}
            <ChevronDown aria-hidden className="size-4 shrink-0 text-site-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="-mt-1 max-w-3xl pb-5 leading-relaxed text-site-muted">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ c }: { c: MarketingCopy }) {
  return (
    <section className={SECTION} aria-labelledby="faq-title">
      <Container className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <SectionTitle title={c.faq.title} id="faq-title" />
          <ArrowLink href="/faq" className="mt-5">
            {c.faq.more}
          </ArrowLink>
        </div>
        <FaqList items={c.faq.items.slice(0, 6)} />
      </Container>
    </section>
  );
}

/* ─────────────────────────── Final CTA ─────────────────────────── */

export function FinalCta({ c, lang, biz }: { c: MarketingCopy; lang: Lang; biz: BusinessConfig }) {
  const f = c.finalCta;
  return (
    <section className="bg-site-green py-14 text-white sm:py-16" aria-labelledby="final-title">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <H2 tone="dark" id="final-title">{f.title}</H2>
          <Lead tone="dark" className="mt-3">{f.sub}</Lead>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link href="/create-preview" className={btn("lime", "lg")}>
            {f.primary} <ArrowRight aria-hidden />
          </Link>
          <Link href="/contact" className={btn("outline-dark", "lg")}>
            {f.secondary}
          </Link>
          <WhatsAppButton biz={biz} lang={lang} label={f.whatsapp} variant="outline-dark" />
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Page header for inner pages ─────────────────────────── */

export function PageHero({ title, sub, children, crumbs, home }: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode; crumbs?: { href: string; label: string }[]; home: string }) {
  return (
    <section className="border-b border-site-line bg-site-soft">
      <Container className="py-10 sm:py-14">
        {crumbs && crumbs.length > 0 && <Breadcrumbs home={home} items={crumbs} />}
        <h1 className="mt-4 max-w-3xl text-balance text-[2rem] font-semibold leading-tight text-site-ink sm:text-[2.625rem]">{title}</h1>
        {sub && <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-site-muted">{sub}</p>}
        {children}
      </Container>
    </section>
  );
}

export function Breadcrumbs({ home, items }: { home: string; items: { href: string; label: string }[] }) {
  const all = [{ href: "/", label: home }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-site-muted">
        {all.map((it, i) => (
          <li key={`${i}-${it.href}`} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i === all.length - 1 ? (
              <span aria-current="page" className="text-site-ink">
                {it.label}
              </span>
            ) : (
              <Link href={it.href} className="hover:text-site-ink hover:underline">
                {it.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
