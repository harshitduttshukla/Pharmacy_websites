import { Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OpeningHours } from "@/components/pharmacy/opening-hours";
import { getDict } from "@/lib/i18n-server";
import { getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";
import { safeHttpsUrl, telHref, whatsappHref } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p, { title: "Contact & directions", path: "/contact" }) : {};
}

export default async function ContactPage({ params }: Props) {
  const { slug } = await params;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { lang, t } = await getDict();
  const address = [p.profile.addressLine1, p.profile.addressLine2, p.profile.city, p.profile.district, p.profile.state, p.profile.pincode].filter(Boolean).join(", ");
  const maps = safeHttpsUrl(p.profile.mapsUrl);
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-[var(--brand-2)]">{t.contact}</h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-xl border bg-white p-5 text-sm">
          {address && <p className="flex gap-3"><MapPin className="brand-text mt-0.5 size-5 shrink-0" /><span><span className="block text-slate-500">{t.address}</span>{address}</span></p>}
          {p.profile.phone && <p className="flex gap-3"><Phone className="brand-text mt-0.5 size-5 shrink-0" /><span><span className="block text-slate-500">{t.phone}</span><a href={telHref(p.profile.phone)} className="font-medium hover:underline">{p.profile.phone}</a></span></p>}
          {p.profile.email && <p className="flex gap-3"><Mail className="brand-text mt-0.5 size-5 shrink-0" /><span><span className="block text-slate-500">{t.email}</span><a href={`mailto:${p.profile.email}`} className="font-medium hover:underline">{p.profile.email}</a></span></p>}
          <div className="flex flex-wrap gap-2 pt-2">
            {p.profile.phone && <a href={telHref(p.profile.phone)} className="brand-bg inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-white"><Phone className="size-4" /> {t.callNow}</a>}
            {p.profile.whatsapp && <a href={whatsappHref(p.profile.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-medium"><MessageCircle className="size-4" /> {t.whatsapp}</a>}
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-medium"><Navigation className="size-4" /> {t.directions}</a>}
          </div>
        </section>
        <section className="rounded-xl border bg-white p-5">
          <h2 className="mb-3 font-semibold">{t.openingHours}</h2>
          <OpeningHours hours={p.profile.openingHours} t={t} lang={lang} />
        </section>
      </div>
    </div>
  );
}
