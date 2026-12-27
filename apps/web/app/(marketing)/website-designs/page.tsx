import { ArrowRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FinalCta, PageHero } from "@/components/marketing/home";
import Image from "next/image";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { btn, Container } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { DEMO_HOSPITAL_SLUG, DEMO_RETAIL_SLUG, getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { DESIGNS } from "@/lib/marketing/designs";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { cn } from "@/lib/utils";

const P = pagesCopy.en.designsPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/website-designs" } };

const liveHref = (k: string) => (k === "hospital" ? `/p/${DEMO_HOSPITAL_SLUG}` : `/p/${DEMO_RETAIL_SLUG}${k === "classic" ? "" : `?theme=${k}`}`);

export default async function WebsiteDesignsPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].designsPage;
  const crumbs = [{ href: "/website-designs", label: p.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <section className="py-12 sm:py-16">
        <Container>
          <p className="flex items-start gap-3 rounded-2xl bg-ivory p-4 text-sm text-sage ring-1 ring-line" data-testid="designs-note">
            <Info className="mt-0.5 size-4 shrink-0 text-forest" aria-hidden /> {p.note}
          </p>
          <div className="mt-12 space-y-20 sm:space-y-28" data-testid="design-gallery">
            {DESIGNS.map((d, i) => (
              <article key={d.key} id={d.key} className="scroll-mt-24" aria-labelledby={`${d.key}-name`} data-testid={`design-card-${d.key}`}>
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                  <div className="max-w-xl">
                    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", d.live ? "bg-lime text-deep" : "bg-amber-50 text-amber-800 ring-1 ring-amber-200")}>{d.live ? c.liveLabel : c.previewLabel}</span>
                    <h2 id={`${d.key}-name`} className="font-display mt-3 text-2xl font-bold text-ink sm:text-3xl">
                      <span className="mr-2 text-sage tabular-nums">0{i + 1}</span>
                      {d.name[lang]}
                    </h2>
                    <p className="mt-2 text-sage">{d.desc[lang]}</p>
                    <p className="mt-2 text-sm text-ink">
                      <span className="font-semibold">{p.bestFor}:</span> {d.bestFor[lang]}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/create-preview?design=${d.key}`} className={btn("outline", "md")} data-testid={`design-preview-${d.key}`}>
                      {p.previewBtn}
                    </Link>
                    <Link href={`/create-preview?design=${d.key}&select=1`} className={btn("primary", "md")} data-testid={`design-select-${d.key}`}>
                      {p.selectBtn} <ArrowRight aria-hidden />
                    </Link>
                  </div>
                </div>
                <div className="mt-8 grid items-end gap-6 lg:grid-cols-[1fr_260px]">
                  <figure>
                    <figcaption className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-sage">{p.desktop}</figcaption>
                    <Link href={liveHref(d.key)} className="block overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-black/10 transition hover:-translate-y-0.5">
                      <div className="flex h-7 items-center gap-1.5 border-b border-black/5 bg-[#f3f5f1] px-3">
                        <span className="size-2 rounded-full bg-[#e2e7e0]" />
                        <span className="size-2 rounded-full bg-[#e2e7e0]" />
                        <span className="size-2 rounded-full bg-[#e2e7e0]" />
                        <span className="ml-2 truncate text-[0.65rem] text-sage">{liveHref(d.key)}</span>
                      </div>
                      <Image src={`/marketing/screens/v3/theme-${d.key}.webp`} alt={`${d.name[lang]} — ${p.desktop}`} width={1280} height={800} sizes="(min-width: 1024px) 860px, 94vw" className="block h-auto w-full" />
                    </Link>
                  </figure>
                  <figure className="mx-auto w-full max-w-[260px]">
                    <figcaption className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-sage">{p.mobile}</figcaption>
                    <div className="overflow-hidden rounded-[1.8rem] border-[7px] border-deep-900 bg-white shadow-float">
                      <Image src={`/marketing/screens/v3/theme-${d.key}-mobile.webp`} alt={`${d.name[lang]} — ${p.mobile}`} width={585} height={1266} sizes="260px" className="block h-auto w-full" />
                    </div>
                  </figure>
                </div>
                <Link href={liveHref(d.key)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest underline-offset-4 hover:underline" data-testid={`design-live-${d.key}`}>
                  {p.liveDemo} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <FinalCta c={c} lang={lang} biz={getBusinessConfig()} />
    </>
  );
}
