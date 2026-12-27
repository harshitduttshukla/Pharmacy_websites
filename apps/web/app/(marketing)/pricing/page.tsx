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
            <p className="mb-10 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200" data-testid="pricing-preview-notice">
              <span className="font-semibold">{c.pricingTeaser.previewBadge}.</span> {p.previewNotice}
            </p>
          )}
          <div className="grid gap-5 lg:grid-cols-3" data-testid="pricing-plans">
            {PROPOSED_PLANS.map((plan) => (
              <div key={plan.key} className={cn("relative flex flex-col rounded-3xl p-7 sm:p-8", plan.highlight ? "bg-deep text-white shadow-float" : "bg-white ring-1 ring-line")} data-testid={`plan-${plan.key}`}>
                {plan.highlight && <span className="absolute -top-3 left-7 rounded-full bg-lime px-3 py-1 text-xs font-bold text-deep">{p.popular}</span>}
                <p className={cn("font-display text-xl font-bold", plan.highlight ? "text-white" : "text-ink")}>{plan.name[lang]}</p>
                <p className={cn("mt-1 text-sm", plan.highlight ? "text-white/70" : "text-sage")}>{plan.audience[lang]}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tabular-nums" data-testid={`plan-price-${plan.key}`}>{formatInr(plan.priceMonthlyInr)}</span>
                  <span className={cn("text-sm", plan.highlight ? "text-white/70" : "text-sage")}>{p.perYear}</span>
                </p>
                <p className={cn("mt-1 text-sm font-medium", plan.highlight ? "text-white/85" : "text-ink")}>+ {formatInr(plan.setupFeeInr)} {p.setupFee}</p>
                <p className={cn("mt-0.5 text-xs", plan.highlight ? "text-white/60" : "text-sage")}>{p.gst}</p>
                <ul className="mt-7 flex-1 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f.en} className="flex items-start gap-2.5">
                      <Check className={cn("mt-0.5 size-4 shrink-0", plan.highlight ? "text-lime" : "text-forest")} aria-hidden /> {f[lang]}
                    </li>
                  ))}
                </ul>
                <Link href={`/contact?plan=${plan.key}`} className={btn(plan.highlight ? "lime" : "outline", "lg", "mt-8 w-full")}>
                  {p.choose}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-xs text-sage">{c.pricingTeaser.taxNote}</p>
        </Container>
      </section>

      <section className="bg-ivory py-16 sm:py-24" aria-labelledby="compare-title">
        <Container>
          <SectionTitle title={p.compareTitle} id="compare-title" />
          <div className="mt-10 overflow-x-auto rounded-3xl bg-white ring-1 ring-line">
            <table className="w-full min-w-[640px] text-left text-sm" data-testid="pricing-compare">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-6 py-4 font-semibold text-sage">{p.feature}</th>
                  {PROPOSED_PLANS.map((plan) => (
                    <th key={plan.key} scope="col" className="px-6 py-4 text-center font-display font-bold text-ink">
                      {plan.name[lang]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.label.en} className="border-b border-line/70 last:border-0">
                    <th scope="row" className="px-6 py-3.5 font-medium text-ink">{row.label[lang]}</th>
                    {PROPOSED_PLANS.map((plan) => {
                      const v = row.values[plan.key];
                      return (
                        <td key={plan.key} className="px-6 py-3.5 text-center">
                          {v === true ? (
                            <Check className="mx-auto size-5 text-forest" aria-label={p.included} />
                          ) : v === false ? (
                            <Minus className="mx-auto size-5 text-ink/25" aria-label={p.notIncluded} />
                          ) : (
                            <span className="font-semibold tabular-nums text-ink">{v[lang]}</span>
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
              <div key={e.t} className="rounded-3xl bg-ivory p-6 ring-1 ring-line">
                <dt className="font-display text-lg font-bold text-ink">{e.t}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-sage">{e.d}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl bg-accent p-7 sm:flex-row sm:items-center sm:p-9">
            <div>
              <p className="font-display text-xl font-bold text-ink">{p.custom}</p>
              <p className="mt-1 text-sage">{p.customText}</p>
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
