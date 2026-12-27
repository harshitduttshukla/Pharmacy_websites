import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList, FinalCta, PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { btn, Container, SectionTitle } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { COMPARISON, formatInr, PROPOSED_PLANS, pricingApproved } from "@/lib/marketing/pricing";
import { cn } from "@/lib/utils";

const P = pagesCopy.en.pricingPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/pricing" } };

export default async function PricingPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].pricingPage;
  const approved = pricingApproved();
  const crumbs = [{ href: "/pricing", label: p.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <section className="py-14 sm:py-20">
        <Container>
          {!approved && (
            <p className="mb-10 border-l-2 border-amber-500 bg-amber-50/60 py-3 pl-4 pr-3 text-sm text-amber-900" data-testid="pricing-preview-notice">
              <span className="font-semibold">{c.pricingTeaser.previewBadge}.</span> {p.previewNotice}
            </p>
          )}
          <div className="grid gap-5 lg:grid-cols-3" data-testid="pricing-plans">
            {PROPOSED_PLANS.map((plan) => (
              <div key={plan.key} className={cn("relative flex flex-col rounded-lg p-7 sm:p-8", plan.highlight ? "border-2 border-site-green bg-white" : "border border-site-line bg-white")} data-testid={`plan-${plan.key}`}>
                {plan.highlight && <p className="-mt-2 mb-3 text-sm font-medium text-site-green">{p.popular}</p>}
                <p className={"text-xl font-semibold text-site-ink"}>{plan.name[lang]}</p>
                <p className={"mt-1 text-sm text-site-muted"}>{plan.audience[lang]}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-semibold tabular-nums" data-testid={`plan-price-${plan.key}`}>{formatInr(plan.priceMonthlyInr)}</span>
                  <span className={"text-sm text-site-muted"}>{p.perYear}</span>
                </p>
                <p className={"mt-1 text-sm font-medium text-site-ink"}>+ {formatInr(plan.setupFeeInr)} {p.setupFee}</p>
                <p className={"mt-0.5 text-xs text-site-muted"}>{p.gst}</p>
                <ul className="mt-7 flex-1 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f.en} className="flex items-start gap-2.5">
                      <Check className={"mt-0.5 size-4 shrink-0 text-site-green"} aria-hidden /> {f[lang]}
                    </li>
                  ))}
                </ul>
                <Link href={`/contact?plan=${plan.key}`} className={btn(plan.highlight ? "primary" : "outline", "lg", "mt-8 w-full")}>
                  {p.choose}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-xs text-site-muted">{c.pricingTeaser.taxNote}</p>
        </Container>
      </section>

      <section className="bg-site-soft py-16 sm:py-24" aria-labelledby="compare-title">
        <Container>
          <SectionTitle title={p.compareTitle} id="compare-title" />
          <div className="mt-10 overflow-x-auto rounded-lg bg-white ring-1 ring-site-line">
            <table className="w-full min-w-[640px] text-left text-sm" data-testid="pricing-compare">
              <thead>
                <tr className="border-b border-site-line">
                  <th scope="col" className="px-6 py-4 font-semibold text-site-muted">{p.feature}</th>
                  {PROPOSED_PLANS.map((plan) => (
                    <th key={plan.key} scope="col" className="px-6 py-4 text-center font-semibold text-site-ink">
                      {plan.name[lang]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label.en} className="border-b border-site-line/70 last:border-0">
                    <th scope="row" className="px-6 py-3.5 font-medium text-site-ink">{row.label[lang]}</th>
                    {PROPOSED_PLANS.map((plan) => {
                      const v = row.values[plan.key];
                      return (
                        <td key={plan.key} className="px-6 py-3.5 text-center">
                          {v === true ? (
                            <Check className="mx-auto size-5 text-forest" aria-label={p.included} />
                          ) : v === false ? (
                            <Minus className="mx-auto size-5 text-site-ink/25" aria-label={p.notIncluded} />
                          ) : (
                            <span className="font-semibold tabular-nums text-site-ink">{v[lang]}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24" aria-labelledby="explain-title">
        <Container>
          <SectionTitle title={p.explainTitle} id="explain-title" />
          <dl className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {p.explain.map((e) => (
              <div key={e.t} className="rounded-lg bg-site-soft p-6 ring-1 ring-site-line">
                <dt className="text-lg font-semibold text-site-ink">{e.t}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-site-muted">{e.d}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-lg bg-accent p-7 sm:flex-row sm:items-center sm:p-9">
            <div>
              <p className="text-xl font-semibold text-site-ink">{p.custom}</p>
              <p className="mt-1 text-site-muted">{p.customText}</p>
            </div>
            <Link href="/contact" className={btn("primary", "lg", "shrink-0")}>
              {p.customCta}
            </Link>
          </div>
          <div className="mx-auto mt-16 max-w-3xl">
            <FaqList items={[c.faq.items[6], c.faq.items[10], c.faq.items[7]]} />
          </div>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={getBusinessConfig()} />
    </>
  );
}
