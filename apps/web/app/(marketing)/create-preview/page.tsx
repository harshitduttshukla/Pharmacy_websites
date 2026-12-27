import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/home";
import { PreviewBuilder } from "@/components/marketing/preview-builder";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { Container } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { marketingCopy } from "@/lib/marketing/content";
import { isDesignKey } from "@/lib/marketing/designs";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.createPreview;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/create-preview" } };

export default async function CreatePreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].createPreview;
  const sp = await searchParams;
  const design = isDesignKey(sp.design) ? sp.design : "classic";
  const crumbs = [{ href: "/create-preview", label: p.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <section className="py-12 sm:py-16">
        <Container>
          <PreviewBuilder key={`${design}-${sp.select === "1"}`} p={p} c={c} lang={lang} initialDesign={design} startAtDetails={sp.select === "1"} />
        </Container>
      </section>
    </>
  );
}
