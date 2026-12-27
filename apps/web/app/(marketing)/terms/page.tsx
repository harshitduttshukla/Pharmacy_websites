import type { Metadata } from "next";
import { PageHero, Section } from "@/components/marketing/sections";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Terms of service", description: "Terms for using PharmaSetu.", alternates: { canonical: "/terms" } };

const C = {
  en: {
    title: "Terms of service",
    updated: "Last updated: 26 December 2026",
    sections: [
      ["The service", "PharmaSetu is software that helps pharmacies maintain a public website and publish licence, pharmacist and medicine availability information. PharmaSetu does not sell medicines, accept orders, process payments for medicines, or provide medical advice."],
      ["No government affiliation; no compliance guarantee", "PharmaSetu is independent and is not affiliated with, endorsed by or approved by any government department or licensing authority. Using PharmaSetu does not guarantee compliance with any law, rule or order. Each pharmacy is responsible for understanding and meeting its own legal obligations."],
      ["Pharmacy responsibilities", "Pharmacies must keep their information accurate and up to date, publish only information they are entitled to publish, obtain authorisation before publishing a pharmacist’s photo, and must not upload patient data, prescriptions or identity documents. Availability shown is based on the last published list and may not reflect real-time stock."],
      ["Accounts and security", "Keep your password confidential. Owners are responsible for the staff they add and the permissions they grant. We may suspend accounts that misuse the service or threaten its security."],
      ["Subscriptions", "Paid plans are activated manually in this version. If a subscription lapses, editing features may be restricted after a grace period; public disclosure pages are not removed solely because of non-payment."],
      ["Content", "Pharmacies retain ownership of the content they upload and grant PharmaSetu a licence to host and display it as part of the service. Do not upload copyrighted images or price lists you are not permitted to share."],
      ["Limitation of liability", "The service is provided “as is”. To the extent permitted by law, PharmaSetu is not liable for decisions made based on information published by pharmacies, including stock availability."],
      ["Changes", "We may update these terms. Continued use after changes take effect means you accept the updated terms."],
    ],
  },
  hi: {
    title: "सेवा की शर्तें",
    updated: "अंतिम अपडेट: 26 दिसंबर 2026",
    sections: [
      ["सेवा", "फार्मासेतु एक सॉफ़्टवेयर है जो फार्मेसियों को सार्वजनिक वेबसाइट और लाइसेंस, फार्मासिस्ट व दवा उपलब्धता जानकारी प्रकाशित करने में मदद करता है। फार्मासेतु दवाएँ नहीं बेचता, ऑर्डर नहीं लेता और चिकित्सा सलाह नहीं देता।"],
      ["कोई सरकारी संबद्धता नहीं; अनुपालन की कोई गारंटी नहीं", "फार्मासेतु स्वतंत्र है और किसी सरकारी विभाग या लाइसेंसिंग प्राधिकरण से संबद्ध, समर्थित या अनुमोदित नहीं है। इसका उपयोग किसी कानून या आदेश के अनुपालन की गारंटी नहीं देता।"],
      ["फार्मेसी की ज़िम्मेदारियाँ", "जानकारी सही और अद्यतन रखें, फार्मासिस्ट की फ़ोटो प्रकाशित करने से पहले अनुमति लें, और मरीज़ डेटा, पर्चे या पहचान दस्तावेज़ अपलोड न करें। दिखाई गई उपलब्धता अंतिम प्रकाशित सूची पर आधारित है।"],
      ["सदस्यता", "इस संस्करण में भुगतान वाले प्लान मैन्युअल रूप से सक्रिय होते हैं। सदस्यता समाप्त होने पर संपादन सीमित हो सकता है; केवल भुगतान न होने से सार्वजनिक जानकारी नहीं हटाई जाती।"],
      ["दायित्व की सीमा", "सेवा “जैसी है” प्रदान की जाती है। फार्मेसियों द्वारा प्रकाशित जानकारी के आधार पर लिए गए निर्णयों के लिए फार्मासेतु उत्तरदायी नहीं है।"],
    ],
  },
};

export default async function TermsPage() {
  const lang = await getLang();
  const c = C[lang];
  return (
    <>
      <PageHero title={c.title} sub={c.updated} />
      <Section className="max-w-3xl space-y-8">
        {c.sections.map(([h, b]) => <section key={h}><h2 className="text-lg font-semibold">{h}</h2><p className="mt-2 leading-relaxed text-muted-foreground">{b}</p></section>)}
      </Section>
    </>
  );
}
