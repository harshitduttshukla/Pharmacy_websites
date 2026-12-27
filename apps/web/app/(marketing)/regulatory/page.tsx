import { CheckCircle2, CircleDashed, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FinalCta, PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { btn, Container, SectionTitle } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { NEWS_SOURCES, officialDocument, REGULATORY_LAST_REVIEWED } from "@/lib/marketing/regulatory";

const P = pagesCopy.en.regulatoryPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/regulatory" } };

export default async function RegulatoryPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].regulatoryPage;
  const official = officialDocument();
  const crumbs = [{ href: "/regulatory", label: c.nav.resourceItems[0].label }];
  const reviewed = new Date(`${REGULATORY_LAST_REVIEWED}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome}>
        <p className="mt-6 text-sm text-white/60">
          {p.lastReviewed}: {reviewed}
        </p>
      </PageHero>
      <section className="py-14 sm:py-20">
        <Container className="space-y-14">
          <div className="rounded-2xl bg-ivory p-5 text-sm leading-relaxed text-ink ring-1 ring-line sm:p-6" role="note" data-testid="regulatory-disclaimer">
            {c.reg.disclaimer}
          </div>

          <div>
            <SectionTitle title={p.statusTitle} />
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-7 ring-1 ring-line">
                <p className="flex items-center gap-2 font-semibold text-forest">
                  <CheckCircle2 className="size-5" aria-hidden /> {p.verifiedTitle}
                </p>
                <ul className="mt-4 space-y-3 text-sage">
                  {p.verified.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-dashed border-ink/20 p-7">
                <p className="flex items-center gap-2 font-semibold text-amber-800">
                  <CircleDashed className="size-5" aria-hidden /> {p.notVerifiedTitle}
                </p>
                <ul className="mt-4 space-y-3 text-sage">
                  {p.notVerified.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div>
            <SectionTitle title={p.reportedTitle} />
            <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {c.reg.items.map((it, i) => (
                <li key={it.t} className="rounded-2xl bg-ivory p-5 ring-1 ring-line">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-forest">{String(i + 1).padStart(2, "0")}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[0.7rem] font-semibold text-sage ring-1 ring-line">{c.reg.statusLabel}</span>
                  </div>
                  <p className="mt-3 font-semibold text-ink">{it.t}</p>
                  <p className="mt-1 text-sm text-sage">{it.d}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">{p.sourcesTitle}</h2>
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-white p-5 ring-1 ring-line" data-testid="official-source">
                  <p className="text-sm font-semibold text-ink">{p.officialTitle}</p>
                  {official ? (
                    <a href={official.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline underline-offset-4">
                      {official.title} <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-sage">{c.reg.officialPending}</p>
                  )}
                </div>
                <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
                  <p className="text-sm text-sage">{p.sourcesNote}</p>
                  <ul className="mt-3 space-y-2">
                    {NEWS_SOURCES.map((s) => (
                      <li key={s.url}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-start gap-1.5 text-sm font-medium text-forest underline-offset-4 hover:underline">
                          {s.label} <ExternalLink className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">{p.adviceTitle}</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sage">
                  {p.advice.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-deep p-7 text-white">
                <h2 className="font-display text-xl font-bold">{p.helpTitle}</h2>
                <ul className="mt-4 space-y-2 text-white/80">
                  {p.help.map((h) => (
                    <li key={h} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden /> {h}
                    </li>
                  ))}
                </ul>
                <Link href="/features" className={btn("lime", "md", "mt-6")}>
                  {p.featuresCta}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={getBusinessConfig()} />
    </>
  );
}
