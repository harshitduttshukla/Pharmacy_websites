import { Clock, MessageSquare, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { PageHero, Section } from "@/components/marketing/sections";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Book a demo",
  description: "Request a walkthrough of PharmaSetu for your medical store or hospital pharmacy.",
  alternates: { canonical: "/contact" },
};

const SIDE = {
  en: [["We call you back", "A short call to understand your pharmacy and billing software."], ["20-minute walkthrough", "See the dashboard, import and weekly publishing with demo data."], ["Your data is private", "We use your details only to respond. No marketing lists."]],
  hi: [["हम आपको कॉल करेंगे", "आपकी फार्मेसी और बिलिंग सॉफ़्टवेयर समझने के लिए छोटी कॉल।"], ["20 मिनट का डेमो", "डेमो डेटा के साथ डैशबोर्ड, इम्पोर्ट और साप्ताहिक प्रकाशन देखें।"], ["आपकी जानकारी निजी है", "हम आपकी जानकारी केवल जवाब देने के लिए उपयोग करते हैं।"]],
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const lang = await getLang();
  const c = marketing[lang];
  const { plan } = await searchParams;
  const safePlan = plan && /^[A-Z0-9_]{2,40}$/.test(plan) ? plan : undefined;
  const icons = [MessageSquare, Clock, ShieldCheck];
  return (
    <>
      <PageHero title={c.contact.title} sub={c.contact.sub} />
      <Section className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8"><ContactForm c={c.contact} lang={lang} plan={safePlan} /></div>
        <ul className="space-y-6">
          {SIDE[lang].map(([t, d], i) => {
            const Icon = icons[i]!;
            return <li key={t} className="flex gap-4"><span className="h-fit rounded-xl bg-accent p-2.5 text-primary"><Icon className="size-5" /></span><div><p className="font-medium">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div></li>;
          })}
        </ul>
      </Section>
    </>
  );
}
