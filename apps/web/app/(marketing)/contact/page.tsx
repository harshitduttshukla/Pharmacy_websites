import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppButton } from "@/components/marketing/chrome";
import { PageHero } from "@/components/marketing/home";
import { LeadForm } from "@/components/marketing/lead-form";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { Container } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { PROPOSED_PLANS } from "@/lib/marketing/pricing";
import { cn } from "@/lib/utils";

const P = pagesCopy.en.contactPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/contact" } };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].contactPage;
  const biz = getBusinessConfig();
  const sp = await searchParams;
  const demo = sp.intent === "demo";
  const plan = PROPOSED_PLANS.find((x) => x.key === sp.plan);
  const crumbs = [{ href: "/contact", label: p.eyebrow }];
  const hasDetails = biz.phone || biz.email || biz.address;
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={demo ? p.titleDemo : p.title} sub={demo ? p.subDemo : p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <section className="py-12 sm:py-16">
        <Container className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div role="tablist" aria-label={p.eyebrow} className="inline-flex rounded-md bg-site-soft p-1 ring-1 ring-site-line">
              <Link role="tab" aria-selected={!demo} href={plan ? `/contact?plan=${plan.key}` : "/contact"} scroll={false} className={cn("rounded px-4 py-2 text-sm font-medium", !demo ? "bg-white text-site-ink ring-1 ring-site-line" : "text-site-muted hover:text-site-ink")} data-testid="tab-callback">
                {p.tabCallback}
              </Link>
              <Link role="tab" aria-selected={demo} href="/contact?intent=demo" scroll={false} className={cn("rounded px-4 py-2 text-sm font-medium", demo ? "bg-white text-site-ink ring-1 ring-site-line" : "text-site-muted hover:text-site-ink")} data-testid="tab-demo">
                {p.tabDemo}
              </Link>
            </div>
            <div className="mt-8 rounded-lg bg-white p-6 ring-1 ring-site-line sm:p-8">
              <LeadForm key={demo ? "demo" : "callback"} f={c.forms} lang={lang} variant={demo ? "demo" : "callback"} plan={plan?.name.en} />
            </div>
          </div>
          <aside className="space-y-6">
            <div className="rounded-lg bg-site-soft p-6 ring-1 ring-site-line">
              <p className="text-lg font-semibold text-site-ink">{p.expectTitle}</p>
              <ol className="mt-4 space-y-3 text-sm text-site-muted">
                {p.expect.map((e, i) => (
                  <li key={e} className="flex gap-3">
                    <span className="w-4 shrink-0 tabular-nums">{i + 1}.</span>
                    {e}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-lg bg-white p-6 ring-1 ring-site-line">
              <p className="text-lg font-semibold text-site-ink">{p.detailsTitle}</p>
              {hasDetails ? (
                <ul className="mt-4 space-y-2.5 text-sm text-site-ink">
                  {biz.phone && (
                    <li className="flex items-center gap-2">
                      <Phone className="size-4 text-forest" aria-hidden /> <a href={`tel:${biz.phone.replace(/[^\d+]/g, "")}`}>{biz.phone}</a>
                    </li>
                  )}
                  {biz.email && (
                    <li className="flex items-center gap-2">
                      <Mail className="size-4 text-forest" aria-hidden /> <a href={`mailto:${biz.email}`}>{biz.email}</a>
                    </li>
                  )}
                  {biz.address && (
                    <li className="flex items-start gap-2">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden /> {biz.address}
                    </li>
                  )}
                  {biz.supportHours && (
                    <li className="flex items-center gap-2 text-site-muted">
                      <Clock className="size-4 text-forest" aria-hidden /> {biz.supportHours[lang]}
                    </li>
                  )}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-site-muted">{p.noDetails}</p>
              )}
              {biz.whatsapp && (
                <div className="mt-5 border-t border-site-line pt-5">
                  <p className="mb-3 text-sm font-semibold text-site-ink">{p.whatsappTitle}</p>
                  <WhatsAppButton biz={biz} lang={lang} label={c.finalCta.whatsapp} variant="primary" />
                </div>
              )}
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
