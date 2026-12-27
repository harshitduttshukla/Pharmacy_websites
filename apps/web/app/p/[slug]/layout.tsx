import { DEMO_DATA_NOTICE, MEDICINE_AVAILABILITY_NOTICE, NO_MEDICAL_ADVICE_NOTICE } from "@pharmasetu/shared";
import { Info, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FreshnessBanner } from "@/components/pharmacy/bits";
import { SiteHeader } from "@/components/pharmacy/site-header";
import { getDict } from "@/lib/i18n-server";
import { getPharmacy } from "@/lib/pharmacy";
import { safeColor, telHref } from "@/lib/utils";

export default async function PharmacyLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { lang, t } = await getDict();
  const style = { "--brand": safeColor(p.website.primaryColor, "#087F72"), "--brand-2": safeColor(p.website.secondaryColor, "#123047") } as React.CSSProperties;
  const address = [p.profile.addressLine1, p.profile.addressLine2, p.profile.city, p.profile.state, p.profile.pincode].filter(Boolean).join(", ");

  return (
    <div style={style} className="flex min-h-dvh flex-col bg-[#F6FAF9] text-slate-800" lang={lang === "hi" ? "hi" : "en"}>
      {p.isDemo && (
        <div className="bg-amber-100 text-amber-900" data-testid="demo-banner">
          <p className="mx-auto max-w-6xl px-4 py-1.5 text-center text-xs font-medium sm:text-sm">{DEMO_DATA_NOTICE[lang]}</p>
        </div>
      )}
      <SiteHeader slug={p.slug} name={p.name} logoUrl={p.profile.logoUrl} phone={p.profile.phone} lang={lang} t={t} hasPriceList={p.priceListCount > 0 || Boolean(p.publication?.hospitalDisclosure)} />
      <FreshnessBanner freshness={p.freshness} t={t} lang={lang} />
      <main className="flex-1">{children}</main>
      <footer className="brand2-bg mt-16 text-slate-200">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="text-lg font-semibold text-white">{p.name}</p>
            {address && (
              <p className="mt-2 flex gap-2 text-sm text-slate-300">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {address}
              </p>
            )}
            {p.profile.phone && (
              <a href={telHref(p.profile.phone)} className="mt-2 flex items-center gap-2 text-sm text-slate-300 hover:text-white">
                <Phone className="size-4" aria-hidden /> {p.profile.phone}
              </a>
            )}
          </div>
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-white">{t.medicines}</p>
            <Link className="block text-slate-300 hover:text-white" href={`/p/${p.slug}/medicines`}>{t.availableMedicines}</Link>
            <Link className="block text-slate-300 hover:text-white" href={`/p/${p.slug}/licences`}>{t.licenceInfo}</Link>
            <Link className="block text-slate-300 hover:text-white" href={`/p/${p.slug}/pharmacists`}>{t.appointedPharmacist}</Link>
            <Link className="block text-slate-300 hover:text-white" href={`/p/${p.slug}/price-list`}>{t.priceList}</Link>
            <Link className="block text-slate-300 hover:text-white" href={`/p/${p.slug}/privacy`}>{t.privacy}</Link>
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-slate-300">
            <p className="flex gap-2"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />{MEDICINE_AVAILABILITY_NOTICE[lang]}</p>
            <p>{NO_MEDICAL_ADVICE_NOTICE[lang]}</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-slate-400">
            © {new Date().getFullYear()} {p.name}. {t.poweredBy}{" "}
            <Link href="/" className="underline hover:text-white">PharmaSetu</Link>. {t.scanInfo}
          </p>
        </div>
      </footer>
    </div>
  );
}
