import type { Metadata } from "next";
import { ExcelSection, FaqSection, FinalCta, PricingTeaser, RegulatorySection, TrustSection } from "@/components/marketing/home";
import { DashboardShowcase, DesignsShowcase, HeroV3, PreviewBand, SegmentsV3, StorySection, WebsiteShowcase } from "@/components/marketing/home-v3";
import { JsonLd, softwareApplicationLd } from "@/components/marketing/seo";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";
import { homeV3Copy } from "@/lib/marketing/content-v3";

export const metadata: Metadata = {
  title: { absolute: "PharmaSetu — Your pharmacy deserves its own website | Pharmacy websites for Uttar Pradesh" },
  description:
    "Create your pharmacy website, publish your medicine stock, licence and pharmacist details, and manage everything from one dashboard without replacing your billing software. For medical stores and hospital pharmacies in Uttar Pradesh. Hindi and English.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const v = homeV3Copy[lang];
  const biz = getBusinessConfig();
  return (
    <>
      <JsonLd data={softwareApplicationLd(lang)} />
      <HeroV3 c={c} v={v} lang={lang} />
      <RegulatorySection c={c} />
      <WebsiteShowcase v={v} />
      <DashboardShowcase v={v} />
      <StorySection v={v} />
      <DesignsShowcase v={v} lang={lang} />
      <ExcelSection c={c} lang={lang} />
      <SegmentsV3 v={v} />
      <PreviewBand v={v} />
      <PricingTeaser c={c} lang={lang} />
      <TrustSection c={c} lang={lang} biz={biz} />
      <FaqSection c={c} />
      <FinalCta c={c} lang={lang} biz={biz} />
    </>
  );
}
