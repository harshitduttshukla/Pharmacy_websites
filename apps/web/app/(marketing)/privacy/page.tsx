import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Privacy policy", description: "How PharmaSetu collects, uses and protects information.", alternates: { canonical: "/privacy" } };

const C = {
  en: {
    title: "Privacy policy",
    updated: "Last updated: 27 December 2026",
    sections: [
      ["Who we are", "PharmaSetu provides software that lets pharmacies publish a public website and weekly medicine availability information. Each pharmacy is responsible for the information it publishes."],
      ["Information we collect", "Account information (name, email, hashed password) for pharmacy owners and staff; pharmacy business information entered by pharmacies (address, licence details, registered pharmacist details, inventory); callback, demo and preview requests submitted through our forms (see below); and technical logs (IP address, browser, timestamps) used for security and audit."],
      ["What we do not collect", "PharmaSetu does not collect patient records, prescriptions, payment card details, Aadhaar, PAN or other identity documents. Pharmacies are instructed not to upload such data."],
      ["How we use information", "To provide and secure the service, show each pharmacy’s public page, send in-app reminders, respond to demo requests, and keep an audit trail of changes. We do not sell personal information."],
      ["Public information", "Information a pharmacy marks as public — business details, public licence details, registered pharmacist details and the latest published stock list — is visible to anyone. Pharmacist photos are shown only after the pharmacy records the pharmacist’s authorisation."],
      ["Cookies", "We use essential cookies only: secure sign-in cookies, a security (CSRF) token and your language preference. We do not use advertising cookies."],
      ["Security", "Passwords are hashed with Argon2id, sessions use HttpOnly cookies, access is restricted by role and pharmacy, and private documents are never publicly accessible."],
      ["Retention", "Account and pharmacy data are kept while the account is active. Published stock snapshots and audit logs are retained as a historical record. Demo requests are kept for up to 24 months."],
      ["Your choices", "Pharmacy owners can edit or remove their information from the dashboard. To request access or deletion of personal data, contact us through the contact page."],
      ["Changes", "We may update this policy. Material changes will be shown on this page with a new date."],
    ],
  },
  hi: {
    title: "गोपनीयता नीति",
    updated: "अंतिम अपडेट: 27 दिसंबर 2026",
    sections: [
      ["हम कौन हैं", "PharmaSetu एक सॉफ़्टवेयर है जिससे फार्मेसियाँ सार्वजनिक वेबसाइट और साप्ताहिक दवा उपलब्धता जानकारी प्रकाशित कर सकती हैं। प्रकाशित जानकारी की ज़िम्मेदारी संबंधित फार्मेसी की है।"],
      ["हम क्या जानकारी लेते हैं", "फार्मेसी मालिकों और स्टाफ़ के खाते की जानकारी (नाम, ईमेल, हैश किया हुआ पासवर्ड); फार्मेसियों द्वारा दर्ज व्यावसायिक जानकारी; संपर्क फ़ॉर्म से डेमो अनुरोध; और सुरक्षा व ऑडिट के लिए तकनीकी लॉग (IP पता, ब्राउज़र, समय)।"],
      ["हम क्या नहीं लेते", "PharmaSetu मरीज़ों के रिकॉर्ड, पर्चे, कार्ड विवरण, आधार, पैन या अन्य पहचान दस्तावेज़ नहीं लेता।"],
      ["जानकारी का उपयोग", "सेवा प्रदान करने और सुरक्षित रखने, सार्वजनिक पेज दिखाने, रिमाइंडर भेजने, डेमो अनुरोधों का जवाब देने और बदलावों का ऑडिट रखने के लिए। हम व्यक्तिगत जानकारी नहीं बेचते।"],
      ["सार्वजनिक जानकारी", "फार्मेसी जो जानकारी सार्वजनिक चिह्नित करती है वह सभी को दिखती है। फार्मासिस्ट की फ़ोटो केवल उनकी दर्ज अनुमति के बाद दिखाई जाती है।"],
      ["कुकीज़", "हम केवल आवश्यक कुकीज़ उपयोग करते हैं: सुरक्षित साइन-इन, सुरक्षा टोकन और भाषा पसंद। कोई विज्ञापन कुकीज़ नहीं।"],
      ["सुरक्षा", "पासवर्ड Argon2id से हैश होते हैं, सत्र HttpOnly कुकीज़ से, पहुँच भूमिका और फार्मेसी के अनुसार सीमित है।"],
      ["आपके विकल्प", "फार्मेसी मालिक डैशबोर्ड से अपनी जानकारी बदल या हटा सकते हैं। व्यक्तिगत डेटा के लिए संपर्क पेज से हमसे संपर्क करें।"],
    ],
  },
};

export default async function PrivacyPage() {
  const lang = await getLang();
  const c = C[lang];
  const sections = c.sections.map(([h, b]) => (h === "Information we collect" || h === "हम क्या जानकारी लेते हैं" ? [h, `${b} ${pagesCopy[lang].privacyExtra[0]}`] : [h, b]));
  return <LegalPage title={c.title} updated={c.updated} sections={sections} href="/privacy" home={marketingCopy[lang].breadcrumbHome} />;
}
