import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict } from "@/lib/i18n-server";
import { getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Privacy", path: "/privacy" }) : {};
}

export default async function PrivacyPage({ params }: Props) {
  const { slug } = await params;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { lang } = await getDict();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-[var(--brand-2)]">{lang === "hi" ? "गोपनीयता सूचना" : "Privacy notice"}</h1>
      <div className="mt-6 space-y-4 rounded-xl border bg-white p-6 text-sm leading-relaxed text-slate-700">
        {lang === "hi" ? (
          <>
            <p>यह वेबसाइट {p.name} द्वारा फार्मेसी लाइसेंस, फार्मासिस्ट और दवा स्टॉक की सार्वजनिक जानकारी दिखाने के लिए संचालित की जाती है।</p>
            <p>इस वेबसाइट पर कोई खाता, ऑनलाइन ऑर्डर, भुगतान या पर्चा अपलोड नहीं होता। हम आगंतुकों से कोई व्यक्तिगत स्वास्थ्य जानकारी एकत्र नहीं करते।</p>
            <p>भाषा पसंद याद रखने के लिए केवल एक आवश्यक कुकी (ps_lang) का उपयोग होता है। सुरक्षा के लिए सर्वर सामान्य तकनीकी लॉग (जैसे IP पता) सीमित समय तक रख सकता है।</p>
            <p>फार्मासिस्ट की फोटो केवल उनकी दर्ज अनुमति के बाद प्रकाशित की जाती है। किसी प्रश्न के लिए कृपया फार्मेसी से सीधे संपर्क करें।</p>
          </>
        ) : (
          <>
            <p>This website is operated by {p.name} to publish its drug licence details, appointed pharmacist information and medicine stock as public disclosures.</p>
            <p>There are no visitor accounts, online orders, payments or prescription uploads on this website. We do not collect personal health information from visitors.</p>
            <p>A single functional cookie (ps_lang) remembers your language choice. For security, the hosting server may keep standard technical logs (such as IP addresses) for a limited period.</p>
            <p>Pharmacist photographs are published only after the pharmacist&apos;s authorisation has been recorded. For any question about this information, please contact the pharmacy directly.</p>
          </>
        )}
      </div>
    </div>
  );
}
