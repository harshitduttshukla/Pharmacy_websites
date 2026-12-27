import type { Metadata } from "next";
import { SolutionPage } from "@/components/marketing/solution";
import { getLang } from "@/lib/i18n-server";
import { DEMO_HOSPITAL_SLUG, getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.solutions.hospital;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/solutions/hospital-pharmacy" } };

export default async function HospitalPage() {
  const lang = await getLang();
  const p = pagesCopy[lang].solutions;
  return (
    <SolutionPage
      c={marketingCopy[lang]}
      s={p.hospital}
      common={p}
      lang={lang}
      biz={getBusinessConfig()}
      slug="hospital-pharmacy"
      demoHref={`/p/${DEMO_HOSPITAL_SLUG}/price-list`}
      shot={{ src: "/marketing/screens/hospital-prices.png", alt: "Demo hospital pharmacy price list with MRP, PTR and PTC", url: `/p/${DEMO_HOSPITAL_SLUG}/price-list` }}
    />
  );
}
