import { ArrowRight, Check, CircleDashed, MessageCircleQuestion } from "lucide-react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import type { BusinessConfig } from "@/lib/marketing/config";
import type { MarketingCopy } from "@/lib/marketing/content";
import type { PagesCopy } from "@/lib/marketing/pages-content";
import { FinalCta, PageHero } from "./home";
import { breadcrumbLd, JsonLd } from "./seo";
import { btn, BrowserShot, Container, DemoTag, SectionTitle } from "./ui";

type Sol = PagesCopy["solutions"]["retail"];

export function SolutionPage({ c, s, common, lang, biz, slug, shot, demoHref }: { c: MarketingCopy; s: Sol; common: PagesCopy["solutions"]; lang: Lang; biz: BusinessConfig; slug: string; shot: { src: string; alt: string; url: string }; demoHref: string }) {
  const crumbs = [{ href: `/solutions/${slug}`, label: s.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={s.eyebrow} title={s.title} sub={s.sub} crumbs={crumbs} home={c.breadcrumbHome}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/create-preview" className={btn("lime", "lg")}>
            {common.commonCta} <ArrowRight aria-hidden />
          </Link>
          <Link href={demoHref} className={btn("outline-dark", "lg")}>
            {s.demoCta}
          </Link>
        </div>
      </PageHero>
      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div data-reveal>
            <SectionTitle title={s.problemsTitle} />
            <ul className="mt-6 space-y-3">
              {s.problems.map((pr) => (
                <li key={pr} className="flex gap-3 rounded-2xl bg-ivory p-4 text-ink ring-1 ring-line">
                  <MessageCircleQuestion className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden /> {pr}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <BrowserShot src={shot.src} alt={shot.alt} url={shot.url} sizes="(min-width: 1024px) 640px, 92vw" />
            <DemoTag className="mt-3">{c.tour.demoLabel}</DemoTag>
          </div>
        </Container>
      </section>
      <section className="bg-ivory py-16 sm:py-24">
        <Container>
          <SectionTitle title={s.featuresTitle} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {s.features.map((f) => (
              <div key={f.t} className="rounded-3xl bg-white p-7 ring-1 ring-line" data-reveal>
                <Check className="size-6 text-forest" aria-hidden />
                <p className="font-display mt-4 text-xl font-bold text-ink">{f.t}</p>
                <p className="mt-2 leading-relaxed text-sage">{f.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/pricing" className={btn("primary", "lg")}>
              {common.pricingCta}
            </Link>
            <span className="text-sm text-sage">{s.planNote}</span>
          </div>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={biz} />
    </>
  );
}

export function PlannedList({ title, items, planned }: { title: string; items: { t: string; d: string }[]; planned?: boolean }) {
  return (
    <div className={planned ? "rounded-3xl border border-dashed border-ink/20 p-7" : "rounded-3xl bg-white p-7 ring-1 ring-line"} data-testid={planned ? "chains-planned" : "chains-available"}>
      <p className={planned ? "text-sm font-semibold uppercase tracking-[0.12em] text-amber-800" : "text-sm font-semibold uppercase tracking-[0.12em] text-forest"}>{title}</p>
      <ul className="mt-6 space-y-5">
        {items.map((it) => (
          <li key={it.t} className="flex gap-3">
            {planned ? <CircleDashed className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden /> : <Check className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />}
            <span>
              <span className="font-semibold text-ink">{it.t}</span>
              <span className="mt-0.5 block text-sm text-sage">{it.d}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
