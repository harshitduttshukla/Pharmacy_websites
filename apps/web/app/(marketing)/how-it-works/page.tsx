import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHeading, Steps } from "@/components/marketing/sections";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";

export const metadata: Metadata = {
  title: "How it works",
  description: "Set up your pharmacy profile, import inventory from Excel, review and publish weekly, and display the QR poster at your counter.",
  alternates: { canonical: "/how-it-works" },
};

const WEEK = {
  en: {
    title: "Your weekly routine — about 10 minutes",
    items: [
      ["Update stock", "Export from your billing software and import, or adjust quantities directly in the dashboard."],
      ["Review the changes", "PharmaSetu lists what was added, removed or changed since your last publication."],
      ["Preview the public list", "See exactly what customers will see — only public fields, never purchase prices."],
      ["Confirm & publish", "One confirmation creates a permanent snapshot with a date and time in IST."],
    ],
    fresh: "Freshness states",
    states: [["Current", "Published within the last 7 days."], ["Due soon", "Next publication due within 2 days — you get a reminder."], ["Overdue", "More than 7 days old — visitors see a clear warning that the list may be outdated."]],
  },
  hi: {
    title: "आपकी साप्ताहिक प्रक्रिया — लगभग 10 मिनट",
    items: [
      ["स्टॉक अपडेट करें", "बिलिंग सॉफ़्टवेयर से एक्सपोर्ट करके इम्पोर्ट करें, या डैशबोर्ड में सीधे मात्रा बदलें।"],
      ["बदलाव देखें", "पिछले प्रकाशन के बाद क्या जुड़ा, हटा या बदला — फार्मासेतु सूची दिखाता है।"],
      ["सार्वजनिक सूची देखें", "ग्राहक जो देखेंगे वही देखें — केवल सार्वजनिक फ़ील्ड, ख़रीद मूल्य कभी नहीं।"],
      ["पुष्टि करें और प्रकाशित करें", "एक पुष्टि से IST तारीख-समय के साथ स्थायी स्नैपशॉट बनता है।"],
    ],
    fresh: "ताज़गी की स्थिति",
    states: [["वर्तमान", "पिछले 7 दिनों में प्रकाशित।"], ["जल्द देय", "अगला प्रकाशन 2 दिनों में — आपको रिमाइंडर मिलेगा।"], ["समय से पीछे", "7 दिन से पुरानी — आगंतुकों को स्पष्ट चेतावनी दिखती है।"]],
  },
};

export default async function HowPage() {
  const lang = await getLang();
  const c = marketing[lang];
  const w = WEEK[lang];
  const colors = ["bg-success-bg text-success-fg", "bg-warning-bg text-warning-fg", "bg-danger-bg text-danger-fg"];
  return (
    <>
      <PageHero title={c.how.title} sub={c.how.sub} />
      <Section><Steps c={c} /></Section>
      <div className="bg-muted/40">
        <Section className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading title={w.title} />
            <ol className="space-y-4">
              {w.items.map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-primary text-sm font-semibold text-primary">{i + 1}</span>
                  <div><p className="font-medium">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <SectionHeading title={w.fresh} />
            <div className="space-y-3">
              {w.states.map(([t, d], i) => (
                <div key={t} className="flex items-center gap-4 rounded-xl border bg-card p-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[i]}`}>{t}</span>
                  <p className="text-sm text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </div>
      <CtaBand c={c} />
    </>
  );
}
