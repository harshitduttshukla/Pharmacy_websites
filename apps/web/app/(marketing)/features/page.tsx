import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FinalCta, PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { btn, BrowserShot, Container, DemoTag, Eyebrow, H2, Lead } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { cn } from "@/lib/utils";

const P = pagesCopy.en.features;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/features" } };

export default async function FeaturesPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].features;
  const crumbs = [{ href: "/features", label: c.nav.product }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome}>
        <nav aria-label={c.nav.product} className="mt-8 flex flex-wrap gap-2">
          {p.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/85 hover:border-white/40">
              {s.eyebrow}
            </a>
          ))}
        </nav>
      </PageHero>
      {p.sections.map((s, i) => (
        <section key={s.id} id={s.id} className={cn("scroll-mt-20 py-16 sm:py-24", i % 2 === 1 && "bg-ivory")} aria-labelledby={`${s.id}-title`}>
          <Container className={cn("grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
            <div className={cn(i % 2 === 1 && "lg:order-2")} data-reveal>
              <Eyebrow>{s.eyebrow}</Eyebrow>
              <H2 id={`${s.id}-title`} className="mt-4">{s.title}</H2>
              <Lead className="mt-4">{s.desc}</Lead>
              <ul className="mt-6 space-y-2.5">
                {s.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-ink">
                    <Check className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden /> {b}
                  </li>
                ))}
              </ul>
            </div>
            <div data-reveal>
              <BrowserShot src={s.img} alt={s.alt} sizes="(min-width: 1024px) 560px, 92vw" />
              <DemoTag className="mt-3">{c.tour.demoLabel}</DemoTag>
            </div>
          </Container>
        </section>
      ))}
      <section className="py-16">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-accent p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="font-display text-2xl font-bold text-ink">{p.hospitalTitle}</p>
              <p className="mt-2 max-w-xl text-sage">{p.hospitalText}</p>
            </div>
            <Link href="/solutions/hospital-pharmacy" className={btn("primary", "lg", "shrink-0")}>
              {p.hospitalCta}
            </Link>
          </div>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={getBusinessConfig()} />
    </>
  );
}
