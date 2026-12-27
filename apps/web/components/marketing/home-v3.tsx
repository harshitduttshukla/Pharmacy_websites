import { formatIST, THEME_KEYS, THEME_LABELS } from "@pharmasetu/shared";
import { ArrowRight, Check, Download, Monitor, Smartphone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { DEMO_HOSPITAL_SLUG, DEMO_RETAIL_SLUG } from "@/lib/marketing/config";
import type { MarketingCopy } from "@/lib/marketing/content";
import type { HomeV3Copy } from "@/lib/marketing/content-v3";
import { getPharmacy } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";
import { ScreenTabs } from "./screen-tabs";
import { ArrowLink, btn, Container, DemoTag, SectionTitle } from "./ui";

const IMG = "/images/pharmasetu";
const SHOT = "/marketing/screens/v3";

/* ───────────────────────────── Hero ───────────────────────────── */

/**
 * Light, photo-led hero: a (fictional, illustrative) pharmacy counter with the real demo website on a phone and the
 * real latest-publication figures from the demo store's API. No invented statistics.
 */
export async function HeroV3({ c, v, lang }: { c: MarketingCopy; v: HomeV3Copy; lang: Lang }) {
  const h = c.hero;
  const demo = await getPharmacy(DEMO_RETAIL_SLUG);
  const pub = demo?.publication ?? null;
  return (
    <section className="relative overflow-hidden bg-[#F6F3EC]" aria-labelledby="hero-title">
      <Container className="grid items-center gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[0.95fr_1.1fr] lg:gap-12 lg:pb-20 lg:pt-16">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[0.8rem] font-medium text-forest ring-1 ring-line">
            <span aria-hidden className="size-1.5 rounded-full bg-forest" /> {h.label}
          </p>
          <h1 id="hero-title" className="font-display mt-5 text-[2.5rem] font-bold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[3.4rem] xl:text-[3.7rem]" data-testid="hero-title">
            {h.title1} <span className="text-forest">{h.title2}</span>
          </h1>
          {lang === "en" && (
            <p lang="hi" className="font-deva-sys mt-3 text-lg font-semibold text-sage">
              अब हर मेडिकल स्टोर की अपनी वेबसाइट।
            </p>
          )}
          <p className="mt-5 text-[1.08rem] leading-relaxed text-ink/75 sm:text-lg">{h.sub}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/create-preview" className={btn("primary", "lg")} data-testid="hero-primary">
              {h.primary} <ArrowRight aria-hidden />
            </Link>
            <Link href={`/p/${DEMO_RETAIL_SLUG}`} className={btn("outline", "lg")} data-testid="hero-secondary">
              {h.secondary}
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/70">
            {h.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="size-4 text-forest" aria-hidden /> {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[680px] lg:max-w-none">
          <div className="relative pb-10 pl-[16%] sm:pl-[18%]">
            <figure className="relative overflow-hidden rounded-[28px] shadow-[0_30px_60px_-30px_rgba(31,45,42,.45)] ring-1 ring-black/5">
              <Image src={`${IMG}/store-interior.webp`} alt={v.heroVisual.photoNote} width={1536} height={1024} priority sizes="(min-width: 1024px) 620px, 90vw" className="block aspect-[4/3.3] h-auto w-full object-cover" />
              <figcaption className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[0.68rem] font-medium text-white backdrop-blur">{v.heroVisual.photoNote}</figcaption>
            </figure>
            {/* The demo website on a phone, in front of the counter */}
            <div className="absolute bottom-0 left-0 w-[34%] min-w-[118px] max-w-[210px]">
              <figure className="rounded-[2rem] bg-[#1b2421] p-[6px] shadow-[0_24px_50px_-20px_rgba(0,0,0,.55)]">
                <div className="relative overflow-hidden rounded-[1.65rem] bg-white">
                  <span aria-hidden className="absolute left-1/2 top-1.5 z-10 h-[14px] w-16 -translate-x-1/2 rounded-full bg-[#1b2421]" />
                  <Image src={`${SHOT}/site-mobile-home.webp`} alt={v.heroVisual.liveSite} width={585} height={1266} priority sizes="210px" className="block h-auto w-full" />
                </div>
              </figure>
            </div>
            {pub && (
              <div className="absolute right-2 top-2 max-w-[11.5rem] rounded-xl bg-white/95 p-2.5 shadow-card ring-1 ring-black/5 backdrop-blur sm:right-[-4%] sm:top-[8%] sm:max-w-[15rem] sm:rounded-2xl sm:p-3.5" data-testid="hero-publication">
                <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-sage sm:text-[0.7rem]">{v.heroVisual.published}</p>
                <p className="mt-0.5 text-xs font-bold text-ink sm:text-sm">{formatIST(pub.publishedAt, "datetime", lang)}</p>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-[0.7rem] text-sage sm:mt-1.5 sm:text-xs">
                  <span className="font-display text-base font-bold tabular-nums text-forest sm:text-lg">{pub.inStockCount + pub.lowStockCount}</span> {v.heroVisual.available}
                  <span className="text-ink/30">·</span>
                  <span className="tabular-nums">{pub.itemCount}</span> {v.heroVisual.items}
                </p>
              </div>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-sage">
            <DemoTag>{h.note}</DemoTag>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Website showcase (full pages) ───────────────────── */

export function WebsiteShowcase({ v }: { v: HomeV3Copy }) {
  const s = v.showcase;
  return (
    <section id="website" className="scroll-mt-20 py-20 sm:py-28" aria-labelledby="site-title">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionTitle eyebrow={s.eyebrow} title={s.title} sub={s.sub} id="site-title" />
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href={`/p/${DEMO_RETAIL_SLUG}`} className={btn("primary", "md")} data-testid="showcase-demo">
              {s.cta} <ArrowRight aria-hidden />
            </Link>
            <Link href={`/p/${DEMO_RETAIL_SLUG}/medicines`} className={btn("outline", "md")}>{s.catalogue}</Link>
          </div>
        </div>
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_280px]">
          <ScrollFrame className="hidden sm:block" label={`${s.desktop} — ${s.frameLabel}`} icon={<Monitor className="size-3.5" aria-hidden />} caption={s.desktop} url={`/p/${DEMO_RETAIL_SLUG}`} testid="showcase-desktop">
            <Image src={`${SHOT}/site-full-desktop.webp`} alt="" width={1280} height={4865} sizes="(min-width: 1024px) 860px, 94vw" className="block h-auto w-full" />
          </ScrollFrame>
          <div className="mx-auto w-full max-w-[280px]">
            <ScrollFrame phone label={`${s.mobile} — ${s.frameLabel}`} icon={<Smartphone className="size-3.5" aria-hidden />} caption={s.mobile} testid="showcase-mobile">
              <Image src={`${SHOT}/site-full-mobile.webp`} alt="" width={585} height={11511} sizes="270px" className="block h-auto w-full" />
            </ScrollFrame>
          </div>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {s.points.map((p) => (
            <li key={p.t} className="border-t border-line pt-4">
              <p className="font-semibold text-ink">{p.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-sage">{p.d}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function ScrollFrame({ children, label, caption, icon, url, phone, testid, className }: { children: React.ReactNode; label: string; caption: string; icon: React.ReactNode; url?: string; phone?: boolean; testid: string; className?: string }) {
  return (
    <figure data-testid={testid} className={className}>
      <div className={cn("overflow-hidden bg-white", phone ? "rounded-[2.3rem] bg-[#1b2421] p-[7px] shadow-float" : "rounded-2xl border border-black/10 shadow-float")}>
        {!phone && (
          <div className="flex h-9 items-center gap-1.5 border-b border-black/5 bg-[#f3f5f1] px-3">
            <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
            <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
            <span className="size-2.5 rounded-full bg-[#e7ebe5]" />
            {url && <span className="ml-3 truncate rounded-md bg-white px-2 py-0.5 text-[0.7rem] text-sage">{url}</span>}
          </div>
        )}
        <div
          role="region"
          aria-label={label}
          tabIndex={0}
          className={cn("relative overflow-y-auto overscroll-contain bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest [scrollbar-width:thin]", phone ? "h-[560px] rounded-[1.9rem]" : "h-[460px] sm:h-[560px]")}
        >
          {children}
        </div>
      </div>
      <figcaption className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-sage">{icon} {caption}</figcaption>
    </figure>
  );
}

/* ───────────────────── Dashboard showcase ───────────────────── */

export function DashboardShowcase({ v }: { v: HomeV3Copy }) {
  const d = v.dashboard;
  return (
    <section id="dashboard" className="scroll-mt-20 bg-[#EEF2EC] py-20 sm:py-28" aria-labelledby="dash-title">
      <Container>
        <SectionTitle eyebrow={d.eyebrow} title={d.title} sub={d.sub} id="dash-title" />
        <div className="mt-12">
          <ScreenTabs steps={d.steps} demo={d.demo} />
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Store → dashboard → website → QR ───────────────────── */

export function StorySection({ v }: { v: HomeV3Copy }) {
  const s = v.story;
  const visuals = [
    <Image key="store" src={`${IMG}/storefront-varanasi.webp`} alt={s.steps[0]!.t} width={1536} height={1024} sizes="(min-width: 1024px) 280px, 90vw" className="h-full w-full object-cover" />,
    <div key="dash" className="flex h-full items-center bg-[#E6ECE5] p-3">
      <Image src={`${SHOT}/dash-medicines.webp`} alt={s.steps[1]!.t} width={2040} height={1290} sizes="(min-width: 1024px) 280px, 90vw" className="h-auto w-full rounded-lg shadow-card ring-1 ring-black/10" />
    </div>,
    <div key="site" className="flex h-full justify-center overflow-hidden bg-[#F3EFE6] px-4 pt-4 sm:px-8 sm:pt-5">
      <div className="w-[66%] rounded-t-[1.2rem] sm:w-[58%] sm:rounded-t-[1.6rem] bg-[#1b2421] p-[5px] pb-0">
        <Image src={`${SHOT}/site-mobile-medicines.webp`} alt={s.steps[2]!.t} width={585} height={1266} sizes="160px" className="block h-auto w-full rounded-t-[1.3rem]" />
      </div>
    </div>,
    <Image key="qr" src={`${IMG}/counter-standee-poster.webp`} alt={s.steps[3]!.t} width={960} height={1280} sizes="(min-width: 1024px) 280px, 90vw" className="h-full w-full object-cover object-[50%_40%]" data-testid="qr-standee" />,
  ];
  return (
    <section id="story" className="scroll-mt-20 py-20 sm:py-28" aria-labelledby="story-title">
      <Container>
        <SectionTitle eyebrow={s.eyebrow} title={s.title} sub={s.sub} id="story-title" />
        <ol className="mt-12 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4" data-testid="story-steps">
          {s.steps.map((st, i) => (
            <li key={st.t} className="flex flex-col">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-line sm:rounded-3xl">
                {visuals[i]}
                <span className="absolute left-3 top-3 grid size-8 place-items-center rounded-full bg-white text-sm font-bold text-forest shadow-card">{i + 1}</span>
              </div>
              <p className="mt-3 text-[0.95rem] font-semibold leading-snug text-ink sm:mt-4 sm:text-base">{st.t}</p>
              <p className="mt-1 text-[0.8rem] leading-relaxed text-sage sm:text-sm">{st.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs text-sage">{s.photoNote}</p>
          <a href={`/api/public/pharmacies/${DEMO_RETAIL_SLUG}/sample-poster.pdf`} download className={btn("outline", "md", "shrink-0")} data-testid="download-sample-poster">
            <Download aria-hidden /> {s.poster}
          </a>
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Four real designs ───────────────────── */

/** Live demo for a design: the hospital design is shown on the hospital demo, the rest on the retail demo. */
function designHref(k: (typeof THEME_KEYS)[number]) {
  if (k === "hospital") return `/p/${DEMO_HOSPITAL_SLUG}`;
  return `/p/${DEMO_RETAIL_SLUG}${k === "classic" ? "" : `?theme=${k}`}`;
}

export function DesignsShowcase({ v, lang }: { v: HomeV3Copy; lang: Lang }) {
  const d = v.designs;
  return (
    <section id="designs" className="scroll-mt-20 bg-[#F6F3EC] py-20 sm:py-28" aria-labelledby="designs-title">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionTitle eyebrow={d.eyebrow} title={d.title} sub={d.sub} id="designs-title" />
          <Link href="/website-designs" className={btn("outline", "md", "shrink-0")}>{d.all}</Link>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
          {THEME_KEYS.map((k) => (
            <article key={k} className="group" data-testid={`design-showcase-${k}`}>
              <Link href={designHref(k)} className="block overflow-hidden rounded-2xl border border-black/10 bg-white shadow-card transition group-hover:-translate-y-0.5 group-hover:shadow-float">
                <Image src={`${SHOT}/theme-${k}-mobile.webp`} alt={`${THEME_LABELS[k][lang]}: ${d.items[k].d}`} width={585} height={1266} sizes="46vw" className="block aspect-[3/4] h-auto w-full object-cover object-top sm:hidden" />
                <Image src={`${SHOT}/theme-${k}.webp`} alt={`${THEME_LABELS[k][lang]}: ${d.items[k].d}`} width={1280} height={800} sizes="(min-width: 768px) 580px, 47vw" className="hidden h-auto w-full sm:block" />
              </Link>
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-md">
                  <h3 className="font-display text-base font-bold text-ink sm:text-xl">{THEME_LABELS[k][lang]}</h3>
                  <p className="mt-1 hidden text-sm leading-relaxed text-sage sm:block">{d.items[k].d}</p>
                  <p className="mt-1 text-xs font-medium text-ink/75">{d.items[k].best}</p>
                </div>
                <ArrowLink href={designHref(k)}>{d.open}</ArrowLink>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Retail vs hospital ───────────────────── */

export function SegmentsV3({ v }: { v: HomeV3Copy }) {
  const s = v.segments;
  const cards = [
    { ...s.retail, img: `${IMG}/storefront-varanasi.webp`, href: `/p/${DEMO_RETAIL_SLUG}`, more: "/solutions/retail-pharmacy" },
    { ...s.hospital, img: `${IMG}/hospital-pharmacy.webp`, href: `/p/${DEMO_HOSPITAL_SLUG}/price-list`, more: "/solutions/hospital-pharmacy" },
  ];
  return (
    <section className="py-20 sm:py-28" aria-labelledby="seg-title">
      <Container>
        <SectionTitle eyebrow={s.eyebrow} title={s.title} id="seg-title" />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {cards.map((card) => (
            <article key={card.tag} className="flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line" data-testid={`segment-${card.more.split("/").pop()}`}>
              <div className="relative aspect-[16/9]">
                <Image src={card.img} alt={card.alt} fill sizes="(min-width: 1024px) 580px, 94vw" className="object-cover" />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-forest shadow-card">{card.tag}</span>
                <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2 py-0.5 text-[0.65rem] text-white">{s.photoNote}</span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-display text-2xl font-bold text-ink">{card.t}</h3>
                <p className="mt-2 text-sage">{card.d}</p>
                <ul className="mt-5 grid gap-2 text-sm text-ink sm:grid-cols-2">
                  {card.points.map((p) => (
                    <li key={p} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden /> {p}</li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-7">
                  <Link href={card.href} className={btn("primary", "md")}>{card.cta} <ArrowRight aria-hidden /></Link>
                  <ArrowLink href={card.more}>{card.tag}</ArrowLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Personalised preview band ───────────────────── */

export function PreviewBand({ v }: { v: HomeV3Copy }) {
  const p = v.previewBand;
  return (
    <section className="py-6 sm:py-10" aria-labelledby="pb-title">
      <Container>
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-forest px-6 py-12 text-white sm:px-12 lg:grid-cols-[1fr_1.1fr] lg:py-16" data-testid="preview-band">
          <div>
            <p className="text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-lime">{p.eyebrow}</p>
            <h2 id="pb-title" className="font-display mt-4 text-[2rem] font-bold leading-[1.08] sm:text-[2.5rem]">{p.title}</h2>
            <p className="mt-4 text-white/80 sm:text-lg">{p.sub}</p>
            <ul className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
              {p.points.map((x) => (
                <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden /> {x}</li>
              ))}
            </ul>
            <Link href="/create-preview" className={btn("lime", "lg", "mt-8")} data-testid="preview-band-cta">
              {p.cta} <ArrowRight aria-hidden />
            </Link>
          </div>
          <figure>
            <div className="overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-white/20">
              <Image src={`${SHOT}/create-preview.webp`} alt={p.demo} width={1600} height={1000} sizes="(min-width: 1024px) 560px, 92vw" className="block h-auto w-full" />
            </div>
            <figcaption className="mt-2 text-xs text-white/70">{p.demo}</figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
