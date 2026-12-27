import type { Metadata } from "next";
import { BeforeAfter, DesignsTeaser, ExcelSection, FaqSection, FinalCta, Hero, HowSection, PricingTeaser, QrSection, RegulatorySection, Segments, TourSection, TrustSection } from "@/components/marketing/home";
import { JsonLd, softwareApplicationLd } from "@/components/marketing/seo";
import { getLang } from "@/lib/i18n-server";
import { getBusinessConfig } from "@/lib/marketing/config";
import { marketingCopy } from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: { absolute: "PharmaSetu — Your medical store. Now online. | Pharmacy websites for Uttar Pradesh" },
  description:
    "Create your pharmacy website, publish weekly medicine stock and licence details, and give customers a counter QR code. For retail medical stores and hospital pharmacies in Uttar Pradesh. Hindi and English.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const biz = getBusinessConfig();
  return (
    <>
      <JsonLd data={softwareApplicationLd(lang)} />
      <Hero c={c} lang={lang} />
      <RegulatorySection c={c} />
      <TourSection c={c} />
      <DesignsTeaser c={c} lang={lang} />
      <ExcelSection c={c} lang={lang} />
      <QrSection c={c} />
      <HowSection c={c} />
      <BeforeAfter c={c} />
      <Segments c={c} />
      <PricingTeaser c={c} lang={lang} />
      <TrustSection c={c} lang={lang} biz={biz} />
      <FaqSection c={c} />
      <FinalCta c={c} lang={lang} biz={biz} />
    </>
  );
}
