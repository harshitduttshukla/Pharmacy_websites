import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactActions, Hours } from "@/components/pharmacy/site/common";
import { siteHref } from "@/components/pharmacy/site/model";
import { bodyWrap, PageHead, SiteShell, surface } from "@/components/pharmacy/site/shell";
import { getPharmacy, loadSite, pharmacyMetadata } from "@/lib/pharmacy";
import { cn, telHref } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Contact & directions", path: "/contact" }) : {};
}

export default async function ContactPage({ params, searchParams }: Props) {
  const site = await loadSite((await params).slug, (await searchParams).theme);
  if (!site) notFound();
  const { p, m, t } = site;
  const address = [p.profile.addressLine1, p.profile.addressLine2, p.profile.city, p.profile.district, p.profile.state, p.profile.pincode].filter(Boolean).join(", ");
  return (
    <SiteShell m={m} current="/contact">
      <PageHead m={m} title={t.contact} sub={t.visitUs} crumbs={[{ href: siteHref(m), label: t.home }, { href: "#", label: t.contact }]} />
      <div className={cn(bodyWrap(m), "grid gap-6 md:grid-cols-2", m.theme === "classic" && "gap-10 text-[15px]")}>
        <section className={cn("space-y-4 text-sm", m.theme === "classic" && "text-[15px]", surface(m))}>
          {address && <p className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-[var(--brand)]" aria-hidden /><span><span className="block text-slate-600">{t.address}</span>{address}</span></p>}
          {p.profile.phone && <p className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-[var(--brand)]" aria-hidden /><span><span className="block text-slate-600">{t.phone}</span><a href={telHref(p.profile.phone)} className="font-medium hover:underline">{p.profile.phone}</a></span></p>}
          {p.profile.email && <p className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-[var(--brand)]" aria-hidden /><span><span className="block text-slate-600">{t.email}</span><a href={`mailto:${p.profile.email}`} className="font-medium hover:underline">{p.profile.email}</a></span></p>}
          <div className="pt-2"><ContactActions m={m} variant={m.theme} /></div>
        </section>
        <section className={surface(m)}>
          <h2 className="mb-3 font-semibold">{t.openingHours}</h2>
          <Hours m={m} />
        </section>
      </div>
    </SiteShell>
  );
}
