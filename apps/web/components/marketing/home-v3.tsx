import { formatIST, THEME_KEYS, THEME_LABELS } from "@pharmasetu/shared";
import { ArrowRight, Download } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { DEMO_HOSPITAL_SLUG, DEMO_RETAIL_SLUG } from "@/lib/marketing/config";
import type { MarketingCopy } from "@/lib/marketing/content";
import type { HomeV3Copy } from "@/lib/marketing/content-v3";
import { getPharmacy } from "@/lib/pharmacy";
import { cn } from "@/lib/utils";
import { ScreenTabs } from "./screen-tabs";
import { SECTION } from "./home";
import { ArrowLink, btn, Container, H2, Lead, SectionTitle } from "./ui";

const IMG = "/images/pharmasetu";
const SHOT = "/marketing/screens/v3";

/* ───────────────────────────── Hero ───────────────────────────── */

/**
 * Plain hero: headline, one paragraph, two actions, and one real screenshot of the demo pharmacy website. The figures
 * under it come from the demo store's latest publication through the API; nothing is invented.
 */
export async function HeroV3({ c, v, lang }: { c: MarketingCopy; v: HomeV3Copy; lang: Lang }) {
  const h = c.hero;
  const demo = await getPharmacy(DEMO_RETAIL_SLUG);
  const pub = demo?.publication ?? null;
  return (
    <section className="bg-white" aria-labelledby="hero-title">
      <Container className="grid items-center gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:pb-20 lg:pt-16">
        <div className="max-w-xl">
          <p className="text-[0.95rem] text-site-muted">{h.label}</p>
          <h1 id="hero-title" className="mt-3 text-balance text-[2rem] font-semibold leading-[1.12] text-site-ink sm:text-[2.75rem] xl:text-[3.125rem]" data-testid="hero-title">
            {h.title1} {h.title2}
          </h1>
          {lang === "en" && (
            <p lang="hi" className="font-deva-sys mt-3 text-lg text-site-muted">
              अब हर मेडिकल स्टोर की अपनी वेबसाइट।
            </p>
          )}
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-site-ink/80">{h.sub}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/create-preview" className={btn("primary", "lg")} data-testid="hero-primary">
              {h.primary} <ArrowRight aria-hidden />
            </Link>
            <Link href={`/p/${DEMO_RETAIL_SLUG}`} className={btn("outline", "lg")} data-testid="hero-secondary">
              {h.secondary}
            </Link>
          </div>
          <p className="mt-6 text-sm text-site-muted">{h.facts.join(" · ")}</p>
        </div>

        <figure className="min-w-0">
          <Link href={`/p/${DEMO_RETAIL_SLUG}`} className="block overflow-hidden rounded-lg border border-site-line bg-white hover:border-site-ink/30" aria-label={v.heroVisual.liveSite}>
            <div className="truncate border-b border-site-line bg-site-soft px-3 py-1.5 text-xs text-site-muted">/p/{DEMO_RETAIL_SLUG}</div>
            {/* Phones get the phone screenshot (readable at that size); larger screens the desktop one. */}
            <Image src={`${SHOT}/site-mobile-home.webp`} alt={`${v.heroVisual.liveSite}: ${h.note}`} width={780} height={1688} priority sizes="92vw" className="block aspect-[4/3.4] h-auto w-full object-cover object-top sm:hidden" />
            <Image src={`${SHOT}/theme-classic.webp`} alt={`${v.heroVisual.liveSite}: ${h.note}`} width={1280} height={800} priority sizes="(min-width: 1024px) 680px, 92vw" className="hidden h-auto w-full sm:block" />
          </Link>
          <figcaption className="mt-3 space-y-1 text-sm text-site-muted">
            {pub && (
              <p data-testid="hero-publication">
                {v.heroVisual.published}: <span className="font-medium text-site-ink">{formatIST(pub.publishedAt, "datetime", lang)}</span> ·{" "}
                <span className="tabular-nums">{pub.inStockCount + pub.lowStockCount}</span> {v.heroVisual.available} · <span className="tabular-nums">{pub.itemCount}</span> {v.heroVisual.items}
              </p>
            )}
            <p className="text-xs">{h.note}</p>
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}

/* ───────────────────── Website showcase (full pages) ───────────────────── */

export function WebsiteShowcase({ v }: { v: HomeV3Copy }) {
  const s = v.showcase;
  return (
    <section id="website" className={cn(SECTION, "scroll-mt-20")} aria-labelledby="site-title">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionTitle title={s.title} sub={s.sub} id="site-title" />
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href={`/p/${DEMO_RETAIL_SLUG}`} className={btn("primary", "md")} data-testid="showcase-demo">
              {s.cta} <ArrowRight aria-hidden />
            </Link>
            <Link href={`/p/${DEMO_RETAIL_SLUG}/medicines`} className={btn("outline", "md")}>{s.catalogue}</Link>
          </div>
        </div>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_280px]">
          <ScrollFrame className="hidden sm:block" label={`${s.desktop} — ${s.frameLabel}`} caption={s.desktop} url={`/p/${DEMO_RETAIL_SLUG}`} testid="showcase-desktop">
            <Image src={`${SHOT}/site-full-desktop.webp`} alt="" width={1280} height={5029} sizes="(min-width: 1024px) 860px, 94vw" className="block h-auto w-full" />
          </ScrollFrame>
          <div className="mx-auto w-full max-w-[280px]">
            <ScrollFrame phone label={`${s.mobile} — ${s.frameLabel}`} caption={s.mobile} testid="showcase-mobile">
              <Image src={`${SHOT}/site-full-mobile.webp`} alt="" width={585} height={9620} sizes="270px" className="block h-auto w-full" />
            </ScrollFrame>
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {s.points.map((p) => (
            <li key={p.t} className="border-t border-site-line pt-4">
              <p className="font-semibold text-site-ink">{p.t}</p>
              <p className="mt-1 text-sm leading-relaxed text-site-muted">{p.d}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** A scrollable window onto a full-page screenshot: functional (the visitor scrolls the real page), not decoration. */
function ScrollFrame({ children, label, caption, url, phone, testid, className }: { children: React.ReactNode; label: string; caption: string; url?: string; phone?: boolean; testid: string; className?: string }) {
  return (
    <figure data-testid={testid} className={className}>
      <div className={cn("overflow-hidden bg-white", phone ? "rounded-[1.75rem] border-[6px] border-site-ink" : "rounded-lg border border-site-line")}>
        {!phone && url && <div className="truncate border-b border-site-line bg-site-soft px-3 py-1.5 text-xs text-site-muted">{url}</div>}
        <div
          role="region"
          aria-label={label}
          tabIndex={0}
          className={cn("relative overflow-y-auto overscroll-contain bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-green [scrollbar-width:thin]", phone ? "h-[560px]" : "h-[460px] sm:h-[560px]")}
        >
          {children}
        </div>
      </div>
      <figcaption className="mt-2 text-center text-xs text-site-muted">{caption}</figcaption>
    </figure>
  );
}

/* ───────────────────── Dashboard showcase ───────────────────── */

export function DashboardShowcase({ v }: { v: HomeV3Copy }) {
  const d = v.dashboard;
  return (
    <section id="dashboard" className={cn(SECTION, "scroll-mt-20 bg-site-soft")} aria-labelledby="dash-title">
      <Container>
        <SectionTitle title={d.title} sub={d.sub} id="dash-title" />
        <div className="mt-10">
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
    <Image key="store" src={`${IMG}/storefront-varanasi.webp`} alt={s.steps[0]!.t} width={1536} height={1024} sizes="(min-width: 1024px) 280px, 46vw" className="h-full w-full object-cover" />,
    <div key="dash" className="flex h-full items-center bg-site-soft p-3">
      <Image src={`${SHOT}/dash-medicines.webp`} alt={s.steps[1]!.t} width={2040} height={1290} sizes="(min-width: 1024px) 280px, 46vw" className="h-auto w-full rounded border border-site-line" />
    </div>,
    <div key="site" className="flex h-full justify-center overflow-hidden bg-site-soft px-4 pt-4 sm:px-8 sm:pt-5">
      <div className="w-[66%] overflow-hidden rounded-t-[1rem] border-[4px] border-b-0 border-site-ink sm:w-[58%]">
        <Image src={`${SHOT}/site-mobile-medicines.webp`} alt={s.steps[2]!.t} width={585} height={1266} sizes="160px" className="block h-auto w-full" />
      </div>
    </div>,
    <Image key="qr" src={`${IMG}/counter-standee-poster.webp`} alt={s.steps[3]!.t} width={960} height={1280} sizes="(min-width: 1024px) 280px, 46vw" className="h-full w-full object-cover object-[50%_40%]" data-testid="qr-standee" />,
  ];
  return (
    <section id="story" className={cn(SECTION, "scroll-mt-20")} aria-labelledby="story-title">
      <Container>
        <SectionTitle title={s.title} sub={s.sub} id="story-title" />
        <ol className="mt-10 grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 lg:grid-cols-4" data-testid="story-steps">
          {s.steps.map((st, i) => (
            <li key={st.t} className="flex flex-col">
              <div className="aspect-[4/5] overflow-hidden rounded-lg border border-site-line">{visuals[i]}</div>
              <p className="mt-3 font-semibold leading-snug text-site-ink">
                <span className="font-normal tabular-nums text-site-muted">{i + 1}.</span> {st.t}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-site-muted">{st.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col gap-4 border-t border-site-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs text-site-muted">{s.photoNote}</p>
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
    <section id="designs" className={cn(SECTION, "scroll-mt-20 bg-site-soft")} aria-labelledby="designs-title">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionTitle title={d.title} sub={d.sub} id="designs-title" />
          <Link href="/website-designs" className={btn("outline", "md", "shrink-0")}>{d.all}</Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
          {THEME_KEYS.map((k) => (
            <article key={k} data-testid={`design-showcase-${k}`}>
              <Link href={designHref(k)} className="block overflow-hidden rounded-lg border border-site-line bg-white hover:border-site-ink/30">
                <Image src={`${SHOT}/theme-${k}-mobile.webp`} alt={`${THEME_LABELS[k][lang]}: ${d.items[k].d}`} width={585} height={1266} sizes="46vw" className="block aspect-[3/4] h-auto w-full object-cover object-top sm:hidden" />
                <Image src={`${SHOT}/theme-${k}.webp`} alt={`${THEME_LABELS[k][lang]}: ${d.items[k].d}`} width={1280} height={800} sizes="(min-width: 768px) 580px, 47vw" className="hidden h-auto w-full sm:block" />
              </Link>
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-md">
                  <h3 className="text-base font-semibold text-site-ink sm:text-xl">{THEME_LABELS[k][lang]}</h3>
                  <p className="mt-1 hidden text-sm leading-relaxed text-site-muted sm:block">{d.items[k].d}</p>
                  <p className="mt-1 text-sm text-site-muted">{d.items[k].best}</p>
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
    <section className={cn(SECTION, "bg-site-soft")} aria-labelledby="seg-title">
      <Container>
        <SectionTitle title={s.title} id="seg-title" />
        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-8">
          {cards.map((card) => (
            <article key={card.tag} className="flex flex-col" data-testid={`segment-${card.more.split("/").pop()}`}>
              <figure>
                <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
                  <Image src={card.img} alt={card.alt} fill sizes="(min-width: 1024px) 600px, 94vw" className="object-cover" />
                </div>
                <figcaption className="mt-2 text-xs text-site-muted">{s.photoNote}</figcaption>
              </figure>
              <p className="mt-5 text-sm text-site-muted">{card.tag}</p>
              <h3 className="mt-1 text-2xl font-semibold text-site-ink">{card.t}</h3>
              <p className="mt-2 text-site-muted">{card.d}</p>
              <ul className="mt-4 grid list-disc gap-1.5 pl-5 text-[0.95rem] text-site-ink marker:text-site-muted sm:grid-cols-2 sm:gap-x-8">
                {card.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
                <Link href={card.href} className={btn("primary", "md")}>{card.cta} <ArrowRight aria-hidden /></Link>
                <ArrowLink href={card.more}>{card.tag}</ArrowLink>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────── Personalised preview ───────────────────── */

export function PreviewBand({ v }: { v: HomeV3Copy }) {
  const p = v.previewBand;
  return (
    <section className={SECTION} aria-labelledby="pb-title" data-testid="preview-band">
      <Container className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div>
          <H2 id="pb-title">{p.title}</H2>
          <Lead className="mt-3">{p.sub}</Lead>
          <ul className="mt-5 grid list-disc gap-1.5 pl-5 text-[0.95rem] text-site-ink marker:text-site-muted sm:grid-cols-2 sm:gap-x-8">
            {p.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <Link href="/create-preview" className={btn("primary", "lg", "mt-7")} data-testid="preview-band-cta">
            {p.cta} <ArrowRight aria-hidden />
          </Link>
        </div>
        <figure>
          <div className="overflow-hidden rounded-lg border border-site-line bg-white">
            <Image src={`${SHOT}/create-preview.webp`} alt={p.demo} width={1600} height={1000} sizes="(min-width: 1024px) 600px, 92vw" className="block h-auto w-full" />
          </div>
          <figcaption className="mt-2 text-xs text-site-muted">{p.demo}</figcaption>
        </figure>
      </Container>
    </section>
  );
}
