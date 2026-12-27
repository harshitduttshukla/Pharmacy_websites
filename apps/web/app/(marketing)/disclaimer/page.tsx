import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal";
import { getLang } from "@/lib/i18n-server";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";

const P = pagesCopy.en.disclaimer;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/disclaimer" } };

export default async function DisclaimerPage() {
  const lang = await getLang();
  const d = pagesCopy[lang].disclaimer;
  return <LegalPage title={d.title} updated={d.updated} sections={d.sections} href="/disclaimer" home={marketingCopy[lang].breadcrumbHome} />;
}
