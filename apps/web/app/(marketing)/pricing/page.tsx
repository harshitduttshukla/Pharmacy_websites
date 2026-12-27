import { formatINR } from "@pharmasetu/shared";
import { Check, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero, Section } from "@/components/marketing/sections";
import { buttonVariants } from "@/components/ui/variants";
import { getLang } from "@/lib/i18n-server";
import { marketing } from "@/lib/marketing-content";
import { serverGetOptional } from "@/lib/server-api";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Yearly plans for retail medical stores, hospital pharmacies and multi-branch groups. Manual activation; no card needed to try the demo.",
  alternates: { canonical: "/pricing" },
};

interface Plan { key: string; name: string; description: string | null; priceMonthlyInr: string; priceYearlyInr: string; maxMedicines: number; maxStaff: number; maxBranches: number; features: string[] }

export default async function PricingPage() {
  const lang = await getLang();
  const c = marketing[lang];
  const p = c.pricing;
  const data = await serverGetOptional<{ items: Plan[] }>("/api/public/plans");
  const plans = data?.items ?? [];
  const featured = plans.length > 1 ? plans[1]!.key : plans[0]?.key;
  return (
    <>
      <PageHero title={p.title} sub={p.sub} />
      <Section>
        {plans.length === 0 ? <p className="text-muted-foreground">Plans are not available right now. Please contact us.</p> : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4" data-testid="pricing-plans">
            {plans.map((pl) => (
              <div key={pl.key} className={cn("flex flex-col rounded-2xl border bg-card p-6 shadow-sm", pl.key === featured && "border-primary ring-2 ring-primary/30")}>
                <h2 className="text-lg font-semibold">{pl.name}</h2>
                {pl.description && <p className="mt-1 text-sm text-muted-foreground">{pl.description}</p>}
                <p className="mt-5 text-3xl font-semibold tracking-tight">{formatINR(pl.priceYearlyInr)}<span className="text-base font-normal text-muted-foreground">{p.perYear}</span></p>
                <p className="text-sm text-muted-foreground">{p.billedYearly} {formatINR(pl.priceMonthlyInr)}{p.perMonth}</p>
                <ul className="mt-6 flex-1 space-y-2 text-sm">
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{pl.maxMedicines ? `${p.upTo} ${pl.maxMedicines.toLocaleString("en-IN")} ${p.meds}` : p.unlimited}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{pl.maxStaff} {p.staff}</li>
                  <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{pl.maxBranches} {p.branches}</li>
                  {pl.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{p.features[f] ?? f}</li>)}
                </ul>
                <Link href={`/contact?plan=${pl.key}`} className={buttonVariants({ variant: pl.key === featured ? "default" : "outline", className: "mt-6" })}>{p.contact}</Link>
              </div>
            ))}
          </div>
        )}
        <p className="mt-8 flex max-w-4xl gap-2 text-sm text-muted-foreground"><Info className="mt-0.5 size-4 shrink-0" />{p.note}</p>
      </Section>
      <CtaBand c={c} />
    </>
  );
}
