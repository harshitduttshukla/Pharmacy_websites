import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { btn, Container } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.helpPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/help" } };

export default async function HelpPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].helpPage;
  const crumbs = [{ href: "/help", label: p.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <section className="py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[240px_1fr]">
          <nav aria-label={p.title} className="lg:sticky lg:top-24 lg:self-start">
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {p.guides.map((g) => (
                <li key={g.id}>
                  <a href={`#${g.id}`} className="block rounded-lg px-3 py-2 text-sm font-medium text-sage ring-1 ring-line hover:bg-ivory hover:text-ink lg:ring-0">
                    {g.t}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-6" data-testid="help-guides">
            {p.guides.map((g) => (
              <article key={g.id} id={g.id} className="scroll-mt-24 rounded-3xl bg-white p-6 ring-1 ring-line sm:p-8">
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">{g.t}</h2>
                <ol className="mt-5 space-y-3">
                  {g.steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-ink/85">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-forest">{i + 1}</span>
                      <span className="pt-0.5">{s}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
            <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-deep p-7 text-white sm:flex-row sm:items-center">
              <div>
                <p className="font-display text-xl font-bold">{p.contactTitle}</p>
                <p className="mt-1 text-white/70">{p.contactText}</p>
              </div>
              <Link href="/contact" className={btn("lime", "lg", "shrink-0")}>
                {c.finalCta.secondary}
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
