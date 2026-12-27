import { Lock } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand, FeatureGrid, PageHero, Section, SectionHeading } from "@/components/marketing/sections";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";

export const metadata: Metadata = {
  title: "Features",
  description: "Pharmacy website, searchable medicine availability, weekly stock publishing, Excel import, licence and pharmacist disclosure, QR poster and hospital PTR/PTC mode.",
  alternates: { canonical: "/features" },
};

const PRIVATE = {
  en: { title: "What stays private", items: ["Purchase price and supplier details", "Batch numbers and expiry dates", "Licence document scans", "Staff accounts and audit log", "Unpublished draft changes"], pub: "What visitors can see", pubItems: ["Pharmacy name, address, hours and contact", "Public licence details and registered pharmacist", "Medicine name, generic, manufacturer, form, strength, pack", "MRP (and optionally selling price; PTR/PTC for hospitals)", "Availability from the last confirmed weekly publication"] },
  hi: { title: "क्या निजी रहता है", items: ["ख़रीद मूल्य और सप्लायर विवरण", "बैच नंबर और एक्सपायरी तारीख", "लाइसेंस दस्तावेज़ की स्कैन", "स्टाफ़ खाते और ऑडिट लॉग", "अप्रकाशित ड्राफ़्ट बदलाव"], pub: "आगंतुक क्या देख सकते हैं", pubItems: ["फार्मेसी का नाम, पता, समय और संपर्क", "सार्वजनिक लाइसेंस विवरण और पंजीकृत फार्मासिस्ट", "दवा का नाम, जेनेरिक, निर्माता, रूप, शक्ति, पैक", "MRP (वैकल्पिक बिक्री मूल्य; अस्पताल के लिए PTR/PTC)", "अंतिम पुष्टि किए गए साप्ताहिक प्रकाशन से उपलब्धता"] },
};

export default async function FeaturesPage() {
  const lang = await getLang();
  const c = marketing[lang];
  const p = PRIVATE[lang];
  return (
    <>
      <PageHero title={c.featuresTitle} sub={c.featuresSub} />
      <Section><FeatureGrid c={c} /></Section>
      <div className="bg-muted/40">
        <Section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6">
            <SectionHeading title={p.pub} />
            <ul className="space-y-2 text-sm">{p.pubItems.map((i) => <li key={i} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />{i}</li>)}</ul>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="mb-10 flex items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl"><Lock className="size-6 text-primary" />{p.title}</h2>
            <ul className="space-y-2 text-sm">{p.items.map((i) => <li key={i} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-secondary" />{i}</li>)}</ul>
          </div>
        </Section>
      </div>
      <CtaBand c={c} />
    </>
  );
}
