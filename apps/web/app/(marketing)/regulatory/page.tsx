import { REGULATORY_SOURCES } from "@pharmasetu/shared";
import { AlertTriangle, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { PageHero, Section } from "@/components/marketing/sections";
import { getLang } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Regulatory information",
  description: "A plain-language summary of recent pharmacy disclosure announcements in Uttar Pradesh, with links to official sources. Not legal advice.",
  alternates: { canonical: "/regulatory" },
};

const C = {
  en: {
    title: "Pharmacy disclosure in Uttar Pradesh — a plain-language summary",
    sub: "What recent announcements ask pharmacies to make available, and how PharmaSetu can help you publish it.",
    disclaimerTitle: "Please read: not legal advice",
    disclaimer: "This page is a simplified summary prepared by PharmaSetu from publicly reported information. It may be incomplete or out of date, and it is not legal advice. PharmaSetu is not affiliated with the Government of Uttar Pradesh, the Food Safety and Drug Administration, or any licensing authority. Always confirm current requirements from the official order and your licensing authority.",
    summaryTitle: "What has been reported",
    summary: [
      "Pharmacies are expected to make key information available to the public, including licence details and the registered pharmacist on duty.",
      "Information about available medicines should be accessible to customers and kept reasonably up to date — reports refer to weekly updates.",
      "Hospital and inpatient pharmacies may be expected to show price information such as PTR/PTC for medicines and devices.",
      "Display at the premises (for example a notice or QR code at the counter) helps customers find this information.",
    ],
    helpTitle: "How PharmaSetu helps",
    help: [
      ["Licence & pharmacist pages", "Enter licence details (e.g. Form 20/21) and registered pharmacist information once; they are shown on your public page."],
      ["Weekly stock publication", "Publish a dated, read-only snapshot of medicine availability every week, with reminders and an overdue warning."],
      ["Hospital price disclosure", "Optional PTR/PTC columns for hospital and inpatient pharmacies."],
      ["Counter QR poster", "A bilingual A4 poster linking to your public page."],
      ["Readiness checklist", "An informational checklist of what you have and have not yet published."],
    ],
    sourcesTitle: "Sources",
    secondary: "secondary / news source",
    official: "official source",
  },
  hi: {
    title: "उत्तर प्रदेश में फार्मेसी जानकारी प्रकटीकरण — सरल सारांश",
    sub: "हाल की घोषणाएँ फार्मेसियों से क्या जानकारी उपलब्ध कराने को कहती हैं, और फार्मासेतु इसे प्रकाशित करने में कैसे मदद करता है।",
    disclaimerTitle: "कृपया पढ़ें: यह कानूनी सलाह नहीं है",
    disclaimer: "यह पेज सार्वजनिक रूप से रिपोर्ट की गई जानकारी से फार्मासेतु द्वारा तैयार एक सरल सारांश है। यह अधूरा या पुराना हो सकता है और कानूनी सलाह नहीं है। फार्मासेतु उत्तर प्रदेश सरकार, खाद्य सुरक्षा एवं औषधि प्रशासन या किसी लाइसेंसिंग प्राधिकरण से संबद्ध नहीं है। वर्तमान आवश्यकताओं की पुष्टि हमेशा आधिकारिक आदेश और अपने लाइसेंसिंग प्राधिकरण से करें।",
    summaryTitle: "क्या रिपोर्ट किया गया है",
    summary: [
      "फार्मेसियों से अपेक्षा है कि वे लाइसेंस विवरण और ड्यूटी पर पंजीकृत फार्मासिस्ट सहित मुख्य जानकारी जनता को उपलब्ध कराएँ।",
      "उपलब्ध दवाओं की जानकारी ग्राहकों के लिए सुलभ और उचित रूप से अपडेट होनी चाहिए — रिपोर्ट में साप्ताहिक अपडेट का उल्लेख है।",
      "अस्पताल और इनपेशेंट फार्मेसियों से दवाओं और उपकरणों के लिए PTR/PTC जैसी मूल्य जानकारी दिखाने की अपेक्षा हो सकती है।",
      "परिसर में प्रदर्शन (जैसे काउंटर पर नोटिस या QR कोड) ग्राहकों को यह जानकारी खोजने में मदद करता है।",
    ],
    helpTitle: "फार्मासेतु कैसे मदद करता है",
    help: [
      ["लाइसेंस और फार्मासिस्ट पेज", "लाइसेंस विवरण (जैसे फ़ॉर्म 20/21) और पंजीकृत फार्मासिस्ट की जानकारी एक बार दर्ज करें; यह आपके सार्वजनिक पेज पर दिखती है।"],
      ["साप्ताहिक स्टॉक प्रकाशन", "हर सप्ताह दवा उपलब्धता का दिनांकित, केवल-पठन स्नैपशॉट प्रकाशित करें, रिमाइंडर और चेतावनी के साथ।"],
      ["अस्पताल मूल्य प्रकटीकरण", "अस्पताल और इनपेशेंट फार्मेसियों के लिए वैकल्पिक PTR/PTC कॉलम।"],
      ["काउंटर QR पोस्टर", "आपके सार्वजनिक पेज से जुड़ा द्विभाषी A4 पोस्टर।"],
      ["रेडीनेस चेकलिस्ट", "आपने क्या प्रकाशित किया है और क्या बाकी है — केवल जानकारी के लिए।"],
    ],
    sourcesTitle: "स्रोत",
    secondary: "द्वितीयक / समाचार स्रोत",
    official: "आधिकारिक स्रोत",
  },
};

export default async function RegulatoryPage() {
  const lang = await getLang();
  const c = C[lang];
  return (
    <>
      <PageHero title={c.title} sub={c.sub} />
      <Section className="space-y-12">
        <div className="flex gap-4 rounded-2xl border border-warning-fg/30 bg-warning-bg p-6 text-warning-fg" role="note" data-testid="regulatory-disclaimer">
          <AlertTriangle className="mt-0.5 size-6 shrink-0" />
          <div><h2 className="font-semibold">{c.disclaimerTitle}</h2><p className="mt-1 text-sm leading-relaxed">{c.disclaimer}</p></div>
        </div>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{c.summaryTitle}</h2>
            <ul className="mt-5 space-y-3">{c.summary.map((s) => <li key={s} className="flex gap-3 text-sm leading-relaxed"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{s}</li>)}</ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{c.helpTitle}</h2>
            <dl className="mt-5 space-y-4">{c.help.map(([t, d]) => <div key={t} className="rounded-xl border bg-card p-4"><dt className="font-medium">{t}</dt><dd className="mt-1 text-sm text-muted-foreground">{d}</dd></div>)}</dl>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{c.sourcesTitle}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {REGULATORY_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">{s.label}<ExternalLink className="size-3" /></a> <span className="text-muted-foreground">— {s.official ? c.official : c.secondary}</span></li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
