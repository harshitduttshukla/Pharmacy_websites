import { ArrowRight, Check, CircleDashed, FileSpreadsheet, Globe2, Hospital, MonitorSmartphone, Network, QrCode, ScanLine, Store, Upload, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import type { BusinessConfig } from "@/lib/marketing/config";
import { DEMO_RETAIL_SLUG } from "@/lib/marketing/config";
import type { MarketingCopy } from "@/lib/marketing/content";
import { DESIGNS } from "@/lib/marketing/designs";
import { formatInr, PROPOSED_PLANS, pricingApproved } from "@/lib/marketing/pricing";
import { demoQrSvg } from "@/lib/marketing/qr";
import { officialDocument } from "@/lib/marketing/regulatory";
import { cn } from "@/lib/utils";
import { WhatsAppButton } from "./chrome";
import { LogoMark } from "./logo";
import { PharmacyPreview } from "./pharmacy-preview";
import { ProductTour } from "./product-tour";
import { SampleImport } from "./sample-import";
import { ScaledFrame } from "./scaled-frame";
import { ArrowLink, btn, BrowserShot, Container, DemoTag, Eyebrow, H2, Lead, PhoneShot, SectionTitle } from "./ui";

const POSTER = "/marketing/screens/poster.png";

/* ───────────────────────────── Hero ───────────────────────────── */

export function Hero({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  const h = c.hero;
  return (
    <section className="relative isolate overflow-hidden bg-deep text-white" aria-labelledby="hero-title">
      <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
      <div aria-hidden className="absolute -right-40 top-[-10rem] -z-10 size-[38rem] rounded-full bg-forest/60 blur-[120px]" />
      <div aria-hidden className="absolute -left-32 bottom-[-14rem] -z-10 size-[30rem] rounded-full bg-lime/10 blur-[110px]" />
      <Container className="grid items-center gap-12 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.08fr_1fr] lg:gap-10 lg:pb-28 lg:pt-24">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[0.8rem] font-medium text-white/85">
            <span aria-hidden className="size-1.5 rounded-full bg-lime" /> {h.label}
          </p>
          <h1 id="hero-title" className="font-display mt-6 text-[2.55rem] font-bold leading-[1.03] tracking-[-0.03em] sm:text-[3.6rem] lg:text-[3.6rem] xl:text-[3.85rem]" data-testid="hero-title">
            {h.title1}
            <br />
            <span className="text-lime">{h.title2}</span>
          </h1>
          {lang === "en" && (
            <p lang="hi" className="font-deva-sys mt-4 text-lg font-semibold text-white/60">
              आपका मेडिकल स्टोर, अब ऑनलाइन।
            </p>
          )}
          <p className="mt-6 text-[1.08rem] leading-relaxed text-white/75 sm:text-lg">{h.sub}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/create-preview" className={btn("lime", "lg")} data-testid="hero-primary">
              {h.primary} <ArrowRight aria-hidden />
            </Link>
            <Link href="/demo" className={btn("outline-dark", "lg")} data-testid="hero-secondary">
              {h.secondary}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
            {h.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-lime" aria-hidden /> {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Composition of real screenshots of the fictional demo pharmacy */}
        <div className="relative mx-auto w-full max-w-[640px] lg:max-w-none">
          <div className="relative pb-[18%] pl-[12%] sm:pl-[14%]">
            <div aria-hidden className="absolute right-[-6%] top-[-8%] hidden w-[58%] rotate-[3deg] opacity-50 lg:block">
              <BrowserShot src="/marketing/screens/dashboard.png" alt="" sizes="360px" />
            </div>
            <div className="relative">
              <BrowserShot src="/marketing/screens/site-desktop.png" alt={`${h.tagWebsite} — ${h.note}`} url={`/p/${DEMO_RETAIL_SLUG}`} priority sizes="(min-width: 1024px) 560px, 80vw" />
              <span className="absolute -top-3 left-4 rounded-full bg-lime px-2.5 py-1 text-[0.7rem] font-bold text-deep shadow">{h.tagWebsite}</span>
            </div>
            <div className="absolute bottom-0 left-0 w-[30%] min-w-[110px] max-w-[190px]">
              <PhoneShot src="/marketing/screens/site-mobile-medicines.png" alt={h.tagPhone} priority sizes="190px" />
            </div>
            <div className="absolute bottom-[4%] right-[-2%] w-[26%] min-w-[96px] max-w-[160px] rotate-[-4deg] overflow-hidden rounded-lg bg-white p-1.5 shadow-float ring-1 ring-black/10">
              <Image src={POSTER} alt={h.tagPoster} width={989} height={1400} sizes="160px" className="h-auto w-full rounded" />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-white/60">
            <DemoTag tone="dark">{h.note}</DemoTag>
            <span className="hidden sm:inline">· {h.tagPhone} · {h.tagPoster} · {h.tagDashboard}</span>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Regulatory information ───────────────────── */

export function RegulatorySection({ c }: { c: MarketingCopy }) {
  const r = c.reg;
  const official = officialDocument();
  return (
    <section id="regulatory" className="bg-ivory py-20 sm:py-28" aria-labelledby="reg-title">
      <Container className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div data-reveal>
          <Eyebrow>{r.eyebrow}</Eyebrow>
          <H2 id="reg-title" className="mt-4">{r.title}</H2>
          <Lead className="mt-5">{r.intro}</Lead>
          <div className="mt-8 rounded-2xl border border-line bg-white p-5 text-sm leading-relaxed text-sage" data-testid="regulatory-disclaimer">
            {r.disclaimer}
          </div>
          <div className="mt-6 flex flex-col gap-3 text-sm">
            {official ? (
              <a href={official.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-forest underline underline-offset-4">
                {r.officialLink}: {official.title}
              </a>
            ) : (
              <p className="inline-flex items-center gap-2 text-sage">
                <CircleDashed className="size-4" aria-hidden /> {r.officialPending}
              </p>
            )}
            <ArrowLink href="/regulatory">{r.sourcesLink}</ArrowLink>
            <ArrowLink href="/how-it-works">{r.howWeHelp}</ArrowLink>
          </div>
        </div>
        <div data-reveal>
          <ol className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {r.items.map((it, i) => (
              <li key={it.t} className="min-w-0 rounded-2xl bg-white p-4 ring-1 ring-line sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-sm font-bold tabular-nums text-forest">{String(i + 1).padStart(2, "0")}</span>
                  <span className="rounded-full bg-ivory px-2 py-0.5 text-[0.7rem] font-semibold text-sage ring-1 ring-line">{r.statusLabel}</span>
                </div>
                <p className="mt-3 text-[0.95rem] font-semibold leading-snug text-ink sm:text-base">{it.t}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-sage sm:text-sm">{it.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-3 rounded-2xl border border-dashed border-ink/15 p-5">
            <p className="text-sm font-semibold text-ink">{r.unclearTitle}</p>
            <ul className="mt-2 space-y-1.5 text-sm text-sage">
              {r.unclear.map((u) => (
                <li key={u} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-sage" /> {u}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Product tour ─────────────────────────── */

export function TourSection({ c }: { c: MarketingCopy }) {
  return (
    <section id="tour" className="py-20 sm:py-28" aria-labelledby="tour-title">
      <Container>
        <SectionTitle eyebrow={c.tour.eyebrow} title={c.tour.title} sub={c.tour.sub} id="tour-title" />
        <div className="mt-12">
          <ProductTour tabs={c.tour.tabs} demoLabel={c.tour.demoLabel} />
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Designs teaser ─────────────────────────── */

export function DesignsTeaser({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  return (
    <section className="overflow-hidden bg-deep py-20 text-white sm:py-28" aria-labelledby="designs-title">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionTitle eyebrow={c.designs.eyebrow} title={c.designs.title} sub={c.designs.sub} tone="dark" id="designs-title" />
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/website-designs" className={btn("outline-dark", "md")}>
              {c.designs.cta}
            </Link>
            <Link href="/create-preview" className={btn("lime", "md")}>
              {c.designs.preview}
            </Link>
          </div>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DESIGNS.map((d) => (
            <Link key={d.key} href={`/website-designs#${d.key}`} className="group block rounded-2xl bg-white/[0.04] p-2.5 ring-1 ring-white/10 transition hover:bg-white/[0.07] hover:ring-lime/40" data-reveal>
              <div className="overflow-hidden rounded-xl bg-white">
                <ScaledFrame width={1120} aspect="16 / 11" label={`${d.name[lang]} — ${c.previewLabel}`}>
                  <PharmacyPreview design={d.key} color={d.defaultColor} device="desktop" lang={lang} hospital={d.key === "hospital"} />
                </ScaledFrame>
              </div>
              <div className="px-1.5 pb-1 pt-3">
                <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[0.68rem] font-semibold", d.live ? "bg-lime text-deep" : "bg-white/10 text-white/75")}>{d.live ? c.liveLabel : c.previewLabel}</span>
                <p className="mt-2 font-semibold">{d.name[lang]}</p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Excel section ─────────────────────────── */

export function ExcelSection({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  const x = c.excel;
  const icons = [MonitorSmartphone, FileSpreadsheet, Globe2];
  return (
    <section id="excel" className="scroll-mt-20 py-20 sm:py-28" aria-labelledby="excel-title">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div data-reveal>
            <SectionTitle eyebrow={x.eyebrow} title={x.title} sub={x.sub} id="excel-title" />
            <dl className="mt-8 grid gap-5 sm:grid-cols-2">
              {x.points.map((p) => (
                <div key={p.t}>
                  <dt className="flex items-center gap-2 font-semibold text-ink">
                    <Check className="size-4 text-forest" aria-hidden /> {p.t}
                  </dt>
                  <dd className="mt-1 pl-6 text-sm text-sage">{p.d}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 rounded-xl bg-ivory p-4 text-sm text-sage ring-1 ring-line">{x.integrationNote}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/samples/sample-inventory-50.xlsx" download className={btn("outline", "md")} data-testid="download-sample-excel">
                <FileSpreadsheet aria-hidden /> {x.download}
              </a>
            </div>
          </div>
          {/* Flow: billing software → file → website */}
          <div data-reveal>
            <ol className="relative grid gap-4 rounded-3xl bg-ivory p-6 ring-1 ring-line sm:grid-cols-3 sm:gap-3 sm:p-8">
              <svg aria-hidden className="pointer-events-none absolute left-[16%] right-[16%] top-[3.6rem] hidden h-2 sm:block" preserveAspectRatio="none" viewBox="0 0 100 2">
                <line x1="0" y1="1" x2="100" y2="1" className="flow-dash" stroke="#075E45" strokeWidth="0.6" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
              </svg>
              {x.flow.map((step, i) => {
                const Icon = icons[i];
                return (
                  <li key={step} className="relative flex items-start gap-4 sm:flex-col sm:items-center sm:text-center">
                    <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl ring-1", i === 2 ? "bg-forest text-lime ring-forest" : "bg-white text-forest ring-line")}>
                      <Icon className="size-6" aria-hidden />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{step}</p>
                      <p className="mt-1 text-sm text-sage">{x.flowNotes[i]}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-5">
              <SampleImport x={x} lang={lang} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── QR section ─────────────────────────── */

export async function QrSection({ c }: { c: MarketingCopy }) {
  const q = c.qr;
  const { svg, isLocal } = await demoQrSvg();
  return (
    <section id="qr" className="relative overflow-hidden bg-forest py-20 text-white sm:py-28" aria-labelledby="qr-title">
      <div aria-hidden className="bg-grid-dark absolute inset-0 [mask-image:radial-gradient(ellipse_at_left,black,transparent_75%)]" />
      <Container className="relative grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div data-reveal>
          <SectionTitle eyebrow={q.eyebrow} title={q.title} sub={q.sub} tone="dark" id="qr-title" />
          <ul className="mt-8 space-y-4">
            {q.points.map((p) => (
              <li key={p.t} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-lime text-deep">
                  <Check className="size-3.5" aria-hidden />
                </span>
                <span>
                  <span className="font-semibold">{p.t}</span>
                  <span className="block text-sm text-white/85">{p.d}</span>
                </span>
              </li>
            ))}
          </ul>
          <a href={`/api/public/pharmacies/${DEMO_RETAIL_SLUG}/sample-poster.pdf`} download className={btn("lime", "lg", "mt-9")} data-testid="download-sample-poster">
            <QrCode aria-hidden /> {q.download}
          </a>
        </div>

        {/* Counter scene: standee with a real QR + a customer's phone */}
        <div className="relative mx-auto w-full max-w-[540px]" data-reveal>
          <div className="relative aspect-square sm:aspect-[5/4]">
            {/* counter */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[22%] rounded-2xl bg-deep-900/70 ring-1 ring-white/10" />
            <div aria-hidden className="absolute inset-x-[4%] bottom-[22%] h-2 rounded-full bg-black/20 blur-sm" />
            {/* standee */}
            <figure className="absolute bottom-[21%] left-[4%] w-[52%] sm:left-[6%] sm:w-[46%] rotate-[-2deg] rounded-2xl bg-white p-4 text-ink shadow-float sm:p-5" data-testid="qr-standee">
              <p className="font-display text-[0.8rem] font-bold leading-tight text-forest sm:text-sm">Scan for medicine availability</p>
              <p lang="hi" className="font-deva-sys text-[0.72rem] font-semibold text-sage sm:text-xs">
                दवाओं की जानकारी के लिए स्कैन करें
              </p>
              <div className="mt-3 rounded-xl bg-ivory p-2.5 ring-1 ring-line [&_svg]:h-auto [&_svg]:w-full" role="img" aria-label={q.scanLabel} dangerouslySetInnerHTML={{ __html: svg }} />
              <p className="mt-2 flex items-center gap-1 text-[0.65rem] font-medium text-sage">
                <ScanLine className="size-3" aria-hidden /> Aarogya Medical Store · Demo
              </p>
            </figure>
            {/* phone */}
            <div className="absolute bottom-[8%] right-[4%] w-[36%] rotate-[4deg]">
              <PhoneShot src="/marketing/screens/site-mobile-home.png" alt="The demo pharmacy website opened on a phone after scanning" sizes="200px" />
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-white/80">
            {q.scanLabel}
            {isLocal ? ` · ${q.localNote}` : ""}
          </p>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── How it works ─────────────────────────── */

export function HowSection({ c, compact }: { c: MarketingCopy; compact?: boolean }) {
  const icons = [Store, Upload, MonitorSmartphone, QrCode];
  return (
    <section className={cn(compact ? "py-16" : "py-20 sm:py-28")} aria-labelledby="how-title">
      <Container>
        <SectionTitle eyebrow={c.how.eyebrow} title={c.how.title} id="how-title" align="center" />
        <ol className="relative mt-14 grid gap-8 md:grid-cols-4 md:gap-6">
          <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-[linear-gradient(90deg,#075E45_50%,transparent_50%)] bg-[length:10px_1px] md:block" />
          {c.how.steps.map((s, i) => {
            const Icon = icons[i];
            return (
              <li key={s.t} className="relative flex gap-4 md:flex-col md:items-center md:text-center" data-reveal>
                <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-forest shadow-card ring-1 ring-line">
                  <Icon className="size-6" aria-hidden />
                  <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-lime text-xs font-bold text-deep">{i + 1}</span>
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-ink">{s.t}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-sage">{s.d}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mx-auto mt-12 max-w-2xl text-center text-sm text-sage">{c.how.note}</p>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Before / after ─────────────────────────── */

export function BeforeAfter({ c }: { c: MarketingCopy }) {
  const b = c.ba;
  return (
    <section className="bg-ivory py-20 sm:py-28" aria-labelledby="ba-title">
      <Container>
        <SectionTitle eyebrow={b.eyebrow} title={b.title} id="ba-title" />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-7 ring-1 ring-line sm:p-9" data-reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sage">{b.beforeTitle}</p>
            <ul className="mt-6 space-y-4">
              {b.before.map((t) => (
                <li key={t} className="flex gap-3 text-ink/80">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600">
                    <X className="size-3.5" aria-hidden />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-deep p-7 text-white sm:p-9" data-reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-lime">{b.afterTitle}</p>
            <ul className="mt-6 space-y-4">
              {b.after.map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-lime text-deep">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Segments ─────────────────────────── */

export function Segments({ c }: { c: MarketingCopy }) {
  const icons = [Store, Hospital, Network];
  return (
    <section className="py-20 sm:py-28" aria-labelledby="seg-title">
      <Container>
        <SectionTitle eyebrow={c.segments.eyebrow} title={c.segments.title} id="seg-title" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {c.segments.items.map((s, i) => {
            const Icon = icons[i];
            return (
              <Link key={s.href} href={s.href} className="group flex flex-col rounded-3xl bg-white p-7 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-card hover:ring-forest/30" data-reveal>
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-accent text-forest">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="rounded-full bg-ivory px-2.5 py-1 text-[0.7rem] font-semibold text-sage ring-1 ring-line">{s.tag}</span>
                </div>
                <p className="font-display mt-6 text-xl font-bold text-ink">{s.t}</p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-sage">{s.d}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
                  {c.segments.more} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Pricing teaser ─────────────────────────── */

export function PricingTeaser({ c, lang }: { c: MarketingCopy; lang: Lang }) {
  const p = c.pricingTeaser;
  const approved = pricingApproved();
  return (
    <section className="bg-ivory py-20 sm:py-28" aria-labelledby="pt-title">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div data-reveal>
          <SectionTitle eyebrow={p.eyebrow} title={p.title} sub={p.sub} id="pt-title" />
          {!approved && <p className="mt-5 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">{p.previewBadge}</p>}
          <div className="mt-8">
            <Link href="/pricing" className={btn("primary", "lg")}>
              {p.cta} <ArrowRight aria-hidden />
            </Link>
          </div>
        </div>
        <ul className="grid gap-3" data-reveal>
          {PROPOSED_PLANS.map((plan) => (
            <li key={plan.key} className={cn("flex items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 sm:p-6", plan.highlight ? "ring-2 ring-forest" : "ring-line")}>
              <div className="min-w-0">
                <p className="font-display text-lg font-bold text-ink">{plan.name[lang]}</p>
                <p className="text-sm text-sage">{plan.audience[lang]}</p>
              </div>
              <p className="shrink-0 text-right">
                <span className="font-display text-2xl font-bold tabular-nums text-ink">{formatInr(plan.priceMonthlyInr)}</span>
                <span className="ml-1 text-sm text-sage">{p.perYear}</span>
                <span className="block text-xs text-sage">+ {formatInr(plan.setupFeeInr)} {p.setup}</span>
              </p>
            </li>
          ))}
          <li className="px-1 text-xs text-sage">{p.taxNote}</li>
        </ul>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Trust ─────────────────────────── */

export function TrustSection({ c, lang, biz }: { c: MarketingCopy; lang: Lang; biz: BusinessConfig }) {
  const t = c.trust;
  const f = biz.founder;
  return (
    <section className="py-20 sm:py-28" aria-labelledby="trust-title">
      <Container>
        <SectionTitle eyebrow={t.eyebrow} title={t.title} sub={t.sub} id="trust-title" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((it, i) => (
            <div key={it.t} className="rounded-3xl bg-ivory p-6 ring-1 ring-line" data-reveal>
              <span className="font-display text-sm font-bold tabular-nums text-forest">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-4 font-semibold text-ink">{it.t}</p>
              <p className="mt-2 text-sm leading-relaxed text-sage">{it.d}</p>
            </div>
          ))}
        </div>
        {f && (
          <figure className="mt-8 grid gap-6 rounded-3xl bg-deep p-7 text-white sm:grid-cols-[auto_1fr] sm:items-center sm:p-9" data-testid="founder">
            {f.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- configured external URL; dimensions fixed
              <img src={f.photoUrl} alt={f.name} width={96} height={96} className="size-24 rounded-2xl object-cover" />
            ) : (
              <span aria-hidden className="grid size-24 place-items-center rounded-2xl bg-forest font-display text-3xl font-bold text-lime">
                {f.name.slice(0, 1)}
              </span>
            )}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">{t.founderTitle}</p>
              <blockquote className="mt-3 text-lg leading-relaxed text-white/85">{f.bio[lang]}</blockquote>
              <figcaption className="mt-4 text-sm text-white/60">
                <span className="font-semibold text-white">{f.name}</span>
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
    <div className={cn("divide-y divide-line rounded-3xl bg-white ring-1 ring-line", className)} data-testid="faq-list">
      {items.map((it) => (
        <details key={it.q} className="group px-5 sm:px-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {it.q}
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-ivory text-forest transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="-mt-1 pb-5 leading-relaxed text-sage">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ c }: { c: MarketingCopy }) {
  return (
    <section className="bg-ivory py-20 sm:py-28" aria-labelledby="faq-title">
      <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <SectionTitle eyebrow={c.faq.eyebrow} title={c.faq.title} id="faq-title" />
          <ArrowLink href="/faq" className="mt-6">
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
    <section className="py-20 sm:py-24" aria-labelledby="final-title">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-deep px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-forest blur-[100px]" />
          <LogoMark tone="inverted" className="mx-auto size-11" />
          <H2 tone="dark" id="final-title" className="mx-auto mt-5 max-w-2xl">
            {f.title}
          </H2>
          <Lead tone="dark" className="mx-auto mt-4 max-w-xl">
            {f.sub}
          </Lead>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/create-preview" className={btn("lime", "lg")}>
              {f.primary} <ArrowRight aria-hidden />
            </Link>
            <Link href="/contact" className={btn("outline-dark", "lg")}>
              {f.secondary}
            </Link>
            <WhatsAppButton biz={biz} lang={lang} label={f.whatsapp} variant="outline-dark" />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ─────────────────────────── Page header for inner pages ─────────────────────────── */

export function PageHero({ eyebrow, title, sub, children, crumbs, home }: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode; crumbs?: { href: string; label: string }[]; home: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-deep text-white">
      <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div aria-hidden className="absolute -right-40 -top-40 -z-10 size-[30rem] rounded-full bg-forest/70 blur-[110px]" />
      <Container className="py-14 sm:py-20">
        {crumbs && crumbs.length > 0 && <Breadcrumbs home={home} items={crumbs} />}
        {eyebrow && <Eyebrow tone="dark" className="mt-6">{eyebrow}</Eyebrow>}
        <h1 className="font-display mt-4 max-w-3xl text-[2.3rem] font-bold leading-[1.05] sm:text-[3.2rem]">{title}</h1>
        {sub && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{sub}</p>}
        {children}
      </Container>
    </section>
  );
}

export function Breadcrumbs({ home, items }: { home: string; items: { href: string; label: string }[] }) {
  const all = [{ href: "/", label: home }, ...items];
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/60">
        {all.map((it, i) => (
          <li key={`${i}-${it.href}`} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i === all.length - 1 ? (
              <span aria-current="page" className="text-white/85">
                {it.label}
              </span>
            ) : (
              <Link href={it.href} className="hover:text-white">
                {it.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

