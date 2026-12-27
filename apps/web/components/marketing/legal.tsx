import { breadcrumbLd, JsonLd } from "./seo";
import { PageHero } from "./home";
import { Container } from "./ui";

export function LegalPage({ title, updated, sections, href, home, extra }: { title: string; updated: string; sections: string[][]; href: string; home: string; extra?: React.ReactNode }) {
  const crumbs = [{ href, label: title }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, home)} />
      <PageHero title={title} sub={updated} crumbs={crumbs} home={home} />
      <section className="py-14 sm:py-20">
        <Container className="max-w-3xl">
          <div className="space-y-9">
            {sections.map(([h, b]) => (
              <section key={h}>
                <h2 className="font-display text-xl font-bold text-ink">{h}</h2>
                <p className="mt-2 leading-relaxed text-sage">{b}</p>
              </section>
            ))}
            {extra}
          </div>
        </Container>
      </section>
    </>
  );
}
