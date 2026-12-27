import { ArrowRight, Check, CircleDashed } from "lucide-react";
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
          <Link href="/create-preview" className={btn("primary", "lg")}>
            {common.commonCta} <ArrowRight aria-hidden />
          </Link>
          <Link href={demoHref} className={btn("outline", "lg")}>
            {s.demoCta}
          </Link>
        </div>
      </PageHero>
      <section className="py-14 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <SectionTitle title={s.problemsTitle} />
            <ul className="mt-6 divide-y divide-site-line border-y border-site-line">
              {s.problems.map((pr) => (
                <li key={pr} className="py-3.5 text-site-ink">
                  {pr}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <BrowserShot src={shot.src} alt={shot.alt} url={shot.url} sizes="(min-width: 1024px) 640px, 92vw" />
            <DemoTag className="mt-3">{c.tour.demoLabel}</DemoTag>
          </div>
        </Container>
      </section>
      <section className="border-t border-site-line bg-site-soft py-14 sm:py-20">
        <Container>
          <SectionTitle title={s.featuresTitle} />
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {s.features.map((f) => (
              <div key={f.t} className="border-t border-site-line pt-4">
                <p className="text-lg font-semibold text-site-ink">{f.t}</p>
                <p className="mt-1.5 leading-relaxed text-site-muted">{f.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/pricing" className={btn("primary", "lg")}>
              {common.pricingCta}
            </Link>
            <span className="text-sm text-site-muted">{s.planNote}</span>
          </div>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={biz} />
    </>
  );
}

export function PlannedList({ title, items, planned }: { title: string; items: { t: string; d: string }[]; planned?: boolean }) {
  return (
    <div className={planned ? "rounded-lg border border-dashed border-site-ink/20 p-7" : "rounded-lg border border-site-line bg-white p-7"} data-testid={planned ? "chains-planned" : "chains-available"}>
      <p className={planned ? "text-lg font-semibold text-amber-800" : "text-lg font-semibold text-site-ink"}>{title}</p>
      <ul className="mt-6 space-y-5">
        {items.map((it) => (
          <li key={it.t} className="flex gap-3">
            {planned ? <CircleDashed className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden /> : <Check className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />}
            <span>
              <span className="font-semibold text-site-ink">{it.t}</span>
              <span className="mt-0.5 block text-sm text-site-muted">{it.d}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
