import { formatIST, MEDICINE_AVAILABILITY_NOTICE, PRESCRIPTION_NOTICE } from "@pharmasetu/shared";
import { ArrowRight, BadgeCheck, Clock, FileText, MapPin, MessageCircle, Navigation, Phone, Search, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MedicineCard, SectionTitle } from "@/components/pharmacy/bits";
import { breadcrumbJsonLd, JsonLd, pharmacyJsonLd } from "@/components/pharmacy/json-ld";
import { OpeningHours } from "@/components/pharmacy/opening-hours";
import { getDict } from "@/lib/i18n-server";
import { getMedicines, getPharmacy, pharmacyMetadata } from "@/lib/pharmacy";
import { safeHttpsUrl, telHref, whatsappHref } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPharmacy((await params).slug);
  return p ? pharmacyMetadata(p) : { title: "Pharmacy not found", robots: { index: false } };
}

export default async function PharmacyHome({ params }: Props) {
  const { slug } = await params;
  const p = await getPharmacy(slug);
  if (!p) notFound();
  const { lang, t } = await getDict();
  const preview = await getMedicines(slug, { availability: "IN_STOCK", pageSize: "8" });
  const heading = (lang === "hi" ? p.website.heroHeadingHi : p.website.heroHeading) || p.name;
  const desc = (lang === "hi" ? p.website.heroDescriptionHi : p.website.heroDescription) || t.scanInfo;
  const about = lang === "hi" ? p.profile.aboutHi || p.profile.about : p.profile.about;
  const address = [p.profile.addressLine1, p.profile.addressLine2, p.profile.city, p.profile.state, p.profile.pincode].filter(Boolean).join(", ");
  const maps = safeHttpsUrl(p.profile.mapsUrl);

  return (
    <>
      <JsonLd data={pharmacyJsonLd(p)} />
      <JsonLd data={breadcrumbJsonLd([{ name: p.name, url: p.publicUrl }])} />

      {/* Hero */}
      <section className="relative overflow-hidden brand2-bg text-white">
        {p.website.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.website.coverImageUrl} alt="" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover opacity-25 [mask-image:linear-gradient(to_right,transparent,black_45%)] lg:block" />
        )}
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            <BadgeCheck className="size-3.5" /> {p.licences[0] ? `${t.licenceNumber}: ${p.licences.map((l) => l.licenceNumber).join(" · ")}` : p.name}
          </p>
          <h1 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">{heading}</h1>
          <p className="mt-3 max-w-2xl text-base text-white/85">{desc}</p>
          <form action={`/p/${p.slug}/medicines`} className="mt-6 flex max-w-2xl gap-2" role="search">
            <label htmlFor="hero-q" className="sr-only">{t.searchPlaceholder}</label>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input id="hero-q" name="q" placeholder={t.searchPlaceholder} className="h-12 w-full rounded-lg border-0 bg-white pl-10 pr-3 text-slate-900 shadow-sm placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-white" />
            </div>
            <button className="brand-bg h-12 rounded-lg px-5 font-medium text-white shadow-sm hover:opacity-95">{t.search}</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            {p.profile.phone && (
              <a href={telHref(p.profile.phone)} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 font-medium text-slate-900">
                <Phone className="size-4" /> {p.profile.phone}
              </a>
            )}
            {p.profile.whatsapp && (
              <a href={whatsappHref(p.profile.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 font-medium backdrop-blur hover:bg-white/20">
                <MessageCircle className="size-4" /> {t.whatsapp}
              </a>
            )}
            {maps && (
              <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 font-medium backdrop-blur hover:bg-white/20">
                <Navigation className="size-4" /> {t.directions}
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {/* Publication stats */}
        <section className="relative z-10 -mt-6 grid gap-3 sm:grid-cols-3" aria-label={t.lastPublished}>
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t.lastPublished}</p>
            <p className="mt-1 font-semibold text-slate-900">{p.freshness.lastPublishedAt ? formatIST(p.freshness.lastPublishedAt, "datetime", lang) : "—"}</p>
          </div>
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t.availableMedicines}</p>
            <p className="mt-1 font-semibold text-slate-900">
              {p.publication ? `${p.publication.inStockCount + p.publication.lowStockCount} / ${p.publication.itemCount}` : "—"}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t.nextUpdateDue}</p>
            <p className="mt-1 font-semibold text-slate-900">{p.freshness.nextDueAt ? formatIST(p.freshness.nextDueAt, "date", lang) : "—"}</p>
          </div>
        </section>

        <p className="mt-6 rounded-lg border border-dashed bg-white px-4 py-3 text-sm text-slate-600" data-testid="availability-notice">
          {MEDICINE_AVAILABILITY_NOTICE[lang]}
        </p>

        {/* Categories */}
        {p.categories.length > 0 && (
          <section className="mt-10">
            <SectionTitle title={t.categories} />
            <div className="flex flex-wrap gap-2">
              {p.categories.map((c) => (
                <Link key={c.slug} href={`/p/${p.slug}/medicines?category=${c.slug}`} className="rounded-full border bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-[var(--brand)] hover:text-[var(--brand)]">
                  {c.name} <span className="text-slate-400">({c.count})</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Medicines preview */}
        <section className="mt-10">
          <SectionTitle
            title={t.availableMedicines}
            subtitle={p.publication ? `${t.lastPublished}: ${formatIST(p.publication.publishedAt, "date", lang)}` : undefined}
            action={
              <Link href={`/p/${p.slug}/medicines`} className="brand-text inline-flex items-center gap-1 text-sm font-medium">
                {t.viewAll} <ArrowRight className="size-4" />
              </Link>
            }
          />
          {preview && preview.items.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {preview.items.map((m) => <MedicineCard key={m.slug} m={m} slug={p.slug} t={t} />)}
            </div>
          ) : (
            <p className="rounded-xl border bg-white p-6 text-sm text-slate-600">{t.notPublishedYet}</p>
          )}
          <p className="mt-3 text-xs text-slate-500">{PRESCRIPTION_NOTICE[lang]}</p>
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Licences */}
          <section className="rounded-xl border bg-white p-5 lg:col-span-2" aria-labelledby="lic-h">
            <SectionTitle title={t.licenceInfo} action={<Link href={`/p/${p.slug}/licences`} className="brand-text text-sm font-medium">{t.viewAll}</Link>} />
            <div className="grid gap-3 sm:grid-cols-2">
              {p.licences.map((l) => (
                <div key={l.licenceNumber} className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{l.licenceTypeLabel}</p>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900">{l.licenceNumber}</p>
                  <p className="mt-1 text-sm text-slate-600">{t.licenceHolder}: {l.holderName}</p>
                </div>
              ))}
            </div>
            {p.profile.licenceHolderName && <p className="mt-3 text-sm text-slate-600">{t.licenceHolder}: <strong>{p.profile.licenceHolderName}</strong></p>}
          </section>

          {/* Pharmacist */}
          <section className="rounded-xl border bg-white p-5">
            <SectionTitle title={t.appointedPharmacist} />
            {p.pharmacists.slice(0, 2).map((ph) => (
              <div key={ph.registrationNumber} className="flex items-center gap-4 py-2">
                {ph.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ph.photoUrl} alt={ph.fullName} width={72} height={72} className="size-18 rounded-full border object-cover" />
                ) : (
                  <div className="grid size-18 place-items-center rounded-full bg-slate-100 text-slate-400"><UserRound className="size-8" /></div>
                )}
                <div>
                  <p className="font-semibold text-slate-900">{ph.fullName}</p>
                  <p className="text-sm text-slate-600">{t.registrationNo}: <span className="font-mono">{ph.registrationNumber}</span></p>
                  {ph.qualification && <p className="text-xs text-slate-500">{ph.qualification}</p>}
                </div>
              </div>
            ))}
            {p.pharmacists.length === 0 && <p className="text-sm text-slate-500">—</p>}
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border bg-white p-5">
            <SectionTitle title={t.openingHours} />
            <OpeningHours hours={p.profile.openingHours} t={t} lang={lang} />
          </section>
          <section className="rounded-xl border bg-white p-5">
            <SectionTitle title={t.contact} />
            {address && <p className="flex gap-2 text-sm text-slate-700"><MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />{address}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {p.profile.phone && <a href={telHref(p.profile.phone)} className="brand-bg inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-white"><Phone className="size-4" /> {t.callNow}</a>}
              {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium"><Navigation className="size-4" /> {t.directions}</a>}
            </div>
          </section>
          <section className="rounded-xl border bg-white p-5">
            <SectionTitle title={t.priceList} />
            <p className="text-sm text-slate-600">{p.publication?.hospitalDisclosure ? t.hospitalPricesIntro : t.manufacturerPriceLists}</p>
            <Link href={`/p/${p.slug}/price-list`} className="brand-text mt-3 inline-flex items-center gap-1.5 text-sm font-medium">
              <FileText className="size-4" /> {t.priceList} ({p.priceListCount}) <ArrowRight className="size-4" />
            </Link>
          </section>
        </div>

        {about && (
          <section className="mt-6 rounded-xl border bg-white p-5">
            <SectionTitle title={t.about} />
            <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-slate-700">{about}</p>
          </section>
        )}
        <p className="mt-6 flex items-center gap-1.5 text-xs text-slate-500"><Clock className="size-3.5" /> {t.confirmWithPharmacy}</p>
      </div>
    </>
  );
}
