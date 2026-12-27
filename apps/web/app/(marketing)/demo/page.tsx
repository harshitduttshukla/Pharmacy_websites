import { TENANT_TYPE_LABELS, type TenantType } from "@pharmasetu/shared";
import { Building2, ExternalLink, KeyRound, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/marketing/sections";
import { buttonVariants } from "@/components/ui/variants";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";
import { serverGetOptional } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Live demo",
  description: "Explore fictional demo pharmacies built with PharmaSetu — a retail medical store and a hospital pharmacy.",
  alternates: { canonical: "/demo" },
};

const SHOW_LOGINS = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGINS === "true";
// Demo credentials are displayed only when demo logins are enabled (never in a real production deployment).
const LOGINS = [
  { role: "Retail owner", email: "owner@aarogya.example", password: "DemoOwner@2026!" },
  { role: "Retail staff", email: "staff@aarogya.example", password: "DemoStaff@2026!" },
  { role: "Hospital owner", email: "owner@citycare.example", password: "DemoHospital@2026!" },
];

export default async function DemoPage() {
  const lang = await getLang();
  const c = marketing[lang];
  const data = await serverGetOptional<{ items: { slug: string; name: string; type: TenantType }[] }>("/api/public/demo-pharmacies");
  return (
    <>
      <PageHero title={c.demo.title} sub={c.demo.sub} />
      <Section className="space-y-12">
        <div>
          <h2 className="mb-5 text-xl font-semibold">{c.demo.publicSites}</h2>
          <div className="grid gap-5 md:grid-cols-2" data-testid="demo-pharmacies">
            {(data?.items ?? []).map((p) => {
              const Icon = p.type === "RETAIL" ? Store : Building2;
              return (
                <div key={p.slug} className="flex flex-col rounded-2xl border bg-card p-6 shadow-sm">
                  <span className="inline-flex self-start rounded-xl bg-accent p-2.5 text-primary"><Icon className="size-5" /></span>
                  <h3 className="mt-4 text-lg font-semibold">{p.name}</h3>
                  <p className="text-sm text-muted-foreground">{TENANT_TYPE_LABELS[p.type][lang]} · Demo / fictional</p>
                  <Link href={`/p/${p.slug}`} className={buttonVariants({ className: "mt-5 self-start" })}>{c.demo.open} <ExternalLink /></Link>
                </div>
              );
            })}
            {(!data || data.items.length === 0) && <p className="text-muted-foreground">Demo pharmacies are not available on this deployment.</p>}
          </div>
        </div>
        {SHOW_LOGINS && (
          <div>
            <h2 className="text-xl font-semibold">{c.demo.logins}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.demo.loginsSub}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {LOGINS.map((l) => (
                <div key={l.email} className="rounded-2xl border bg-card p-5 text-sm">
                  <p className="flex items-center gap-2 font-semibold"><KeyRound className="size-4 text-primary" />{l.role}</p>
                  <p className="mt-3 font-mono text-xs">{l.email}</p>
                  <p className="font-mono text-xs text-muted-foreground">{l.password}</p>
                </div>
              ))}
            </div>
            <Link href="/login" className={buttonVariants({ variant: "outline", className: "mt-5" })}>{c.nav.login}</Link>
          </div>
        )}
      </Section>
    </>
  );
}
