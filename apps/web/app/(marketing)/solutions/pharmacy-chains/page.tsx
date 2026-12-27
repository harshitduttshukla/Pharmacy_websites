import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FinalCta, PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { PlannedList } from "@/components/marketing/solution";
import { btn, Container } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.solutions.chains;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/solutions/pharmacy-chains" } };

export default async function ChainsPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const all = pagesCopy[lang].solutions;
  const s = all.chains;
  const crumbs = [{ href: "/solutions/pharmacy-chains", label: s.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={s.eyebrow} title={s.title} sub={s.sub} crumbs={crumbs} home={c.breadcrumbHome}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className={btn("primary", "lg")}>
            {s.cta} <ArrowRight aria-hidden />
          </Link>
          <Link href="/pricing" className={btn("outline", "lg")}>
            {all.pricingCta}
          </Link>
        </div>
      </PageHero>
      <section className="bg-site-soft py-16 sm:py-24">
        <Container>
          <div className="grid gap-5 lg:grid-cols-2">
            <PlannedList title={s.availableTitle} items={s.available} />
            <PlannedList title={s.plannedTitle} items={s.planned} planned />
          </div>
          <p className="mt-6 max-w-3xl text-sm text-site-muted">{s.plannedNote}</p>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={getBusinessConfig()} />
    </>
  );
}
