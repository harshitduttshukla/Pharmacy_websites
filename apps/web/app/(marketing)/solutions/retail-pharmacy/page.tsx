import type { Metadata } from "next";
import { SolutionPage } from "@/components/marketing/solution";
import { getLang } from "@/lib/i18n-server";
import { DEMO_RETAIL_SLUG, getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.solutions.retail;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/solutions/retail-pharmacy" } };

export default async function RetailPage() {
  const lang = await getLang();
  const p = pagesCopy[lang].solutions;
  return (
    <SolutionPage
      c={marketingCopy[lang]}
      s={p.retail}
      common={p}
      lang={lang}
      biz={getBusinessConfig()}
      slug="retail-pharmacy"
      demoHref={`/p/${DEMO_RETAIL_SLUG}`}
      shot={{ src: "/marketing/screens/site-desktop.png", alt: "Demo medical store website", url: `/p/${DEMO_RETAIL_SLUG}` }}
    />
  );
}
