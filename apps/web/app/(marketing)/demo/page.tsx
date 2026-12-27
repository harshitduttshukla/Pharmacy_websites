import { TENANT_TYPE_LABELS, type TenantType } from "@pharmasetu/shared";
import { ArrowUpRight, Building2, KeyRound, Store } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/marketing/home";
import { breadcrumbLd, JsonLd } from "@/components/marketing/seo";
import { btn, Container, DemoTag, SectionTitle } from "@/components/marketing/ui";
import { getLang } from "@/lib/i18n-server";
import { marketingCopy } from "@/lib/marketing/content";
import { pagesCopy } from "@/lib/marketing/pages-content";
import { serverGetOptional } from "@/lib/server-api";

const P = pagesCopy.en.demoPage;
export const metadata: Metadata = { title: P.meta.title, description: P.meta.description, alternates: { canonical: "/demo" } };

// Demo credentials are displayed only when demo logins are enabled for a demo deployment — never in production.
// The platform admin account is never listed here.
const SHOW_LOGINS = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGINS === "true";
const LOGINS = [
  { role: "Retail owner", email: "owner@aarogya.example", password: "DemoOwner@2026!" },
  { role: "Retail staff", email: "staff@aarogya.example", password: "DemoStaff@2026!" },
  { role: "Hospital owner", email: "owner@citycare.example", password: "DemoHospital@2026!" },
];

export default async function DemoPage() {
  const lang = await getLang();
  const c = marketingCopy[lang];
  const p = pagesCopy[lang].demoPage;
  const data = await serverGetOptional<{ items: { slug: string; name: string; type: TenantType }[] }>("/api/public/demo-pharmacies");
  const crumbs = [{ href: "/demo", label: p.eyebrow }];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs, c.breadcrumbHome)} />
      <PageHero eyebrow={p.eyebrow} title={p.title} sub={p.sub} crumbs={crumbs} home={c.breadcrumbHome} />
      <section className="py-14 sm:py-20">
        <Container className="space-y-20">
          <div>
            <SectionTitle title={p.publicTitle} />
            <div className="mt-8 grid gap-5 md:grid-cols-2" data-testid="demo-pharmacies">
              {(data?.items ?? []).map((ph) => {
                const Icon = ph.type === "RETAIL" ? Store : Building2;
                const href = ph.type === "RETAIL" ? `/p/${ph.slug}` : `/p/${ph.slug}/price-list`;
                return (
                  <Link key={ph.slug} href={href} className="group flex flex-col rounded-lg bg-white p-7 ring-1 ring-site-line transition hover:ring-forest/30">
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-lg bg-accent text-forest">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      <DemoTag>{p.fictional}</DemoTag>
                    </div>
                    <h3 className="mt-5 text-xl font-semibold text-site-ink">{ph.name}</h3>
                    <p className="text-sm text-site-muted">{TENANT_TYPE_LABELS[ph.type][lang]}</p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
                      {p.open} <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                );
              })}
              {(!data || data.items.length === 0) && <p className="text-site-muted">{p.unavailable}</p>}
            </div>
          </div>

          <div>
            <SectionTitle title={p.dashTitle} sub={p.dashSub} />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {p.shots.map((s) => (
                <figure key={s.src} className="overflow-hidden rounded-lg bg-white ring-1 ring-site-line">
                  <Image src={s.src} alt={s.t} width={1920} height={1200} sizes="(min-width: 640px) 580px, 92vw" className="h-auto w-full border-b border-site-line" />
                  <figcaption className="px-4 py-3 text-sm font-semibold text-site-ink">{s.t}</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-site-soft p-7 ring-1 ring-site-line sm:p-9" data-testid="demo-logins">
            <p className="text-xl font-semibold text-site-ink">{p.loginsTitle}</p>
            {SHOW_LOGINS ? (
              <>
                <p className="mt-1 text-sm text-site-muted">{p.loginsSub}</p>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {LOGINS.map((l) => (
                    <div key={l.email} className="rounded-lg bg-white p-5 text-sm ring-1 ring-site-line">
                      <p className="flex items-center gap-2 font-semibold text-site-ink">
                        <KeyRound className="size-4 text-forest" aria-hidden />
                        {l.role}
                      </p>
                      <p className="mt-3 font-mono text-xs">{l.email}</p>
                      <p className="font-mono text-xs text-site-muted">{l.password}</p>
                    </div>
                  ))}
                </div>
                <Link href="/login" className={btn("primary", "md", "mt-6")}>
                  {p.signIn}
                </Link>
              </>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <p className="text-sm text-site-muted">{p.noLogins}</p>
                <Link href="/contact?intent=demo" className={btn("primary", "md")}>
                  {c.forms.submitDemo}
                </Link>
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
