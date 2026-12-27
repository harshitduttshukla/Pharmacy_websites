import type { Metadata } from "next";
import { FaqList, FinalCta, HowSection, PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { Container, SectionTitle } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.howPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/how-it-works" } };

export default async function HowItWorksPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].howPage;
  const crumbs = [{ href: "/how-it-works", label: p.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <HowSection c={c} />
      <section className="bg-ivory py-16 sm:py-24" aria-labelledby="weekly-title">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionTitle title={p.weeklyTitle} id="weekly-title" sub={p.weeklyNote} />
          </div>
          <ol className="grid gap-4 sm:grid-cols-3">
            {p.weekly.map((w, i) => (
              <li key={w.t} className="rounded-3xl bg-white p-6 ring-1 ring-line" data-reveal>
                <span className="grid size-9 place-items-center rounded-full bg-forest text-sm font-bold text-lime">{i + 1}</span>
                <p className="mt-4 font-display text-lg font-bold text-ink">{w.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-sage">{w.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section className="py-16 sm:py-24">
        <Container className="max-w-3xl">
          <FaqList items={[c.faq.items[1], c.faq.items[2], c.faq.items[3], c.faq.items[4]]} />
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={getBusinessConfig()} />
    </>
  );
}
