import type { Metadata } from "next";
import { SiteHome, SiteShell } from "@/components/pharmacy/site/shell";
import { getLang } from "@/lib/i18n-server";
import { normaliseLang } from "@/lib/i18n";
import { buildMockSite } from "@/lib/marketing/mock-site";
import { InertFrame } from "./inert";

/**
 * Renders the real pharmacy website designs with sample data and the visitor's store name, for the marketing
 * preview generator (shown inside an iframe). Nothing is stored; the page is never indexed.
 */
export const metadata: Metadata = { title: "Website preview", robots: { index: false, follow: false, nocache: true } };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

export default async function PreviewFrame({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const lang = one(sp.lang) ? normaliseLang(one(sp.lang)) : await getLang();
  const { m, data } = buildMockSite({ name: one(sp.name), city: one(sp.city), theme: one(sp.theme), color: one(sp.color), type: one(sp.type), lang });
  return (
    <>
      <InertFrame />
      <SiteShell m={m} current="">
        <SiteHome m={m} data={data} />
      </SiteShell>
    </>
  );
}
