import type { PublicPharmacy } from "@pharmasetu/shared";

/** Serialises JSON-LD safely inside a <script> tag (escapes "<" so content cannot close the tag). */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const DAY_MAP: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

export function pharmacyJsonLd(p: PublicPharmacy) {
  return {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: p.name,
    url: p.publicUrl,
    telephone: p.profile.phone ?? undefined,
    email: p.profile.email ?? undefined,
    image: p.profile.logoUrl ? new URL(p.profile.logoUrl, p.publicUrl).toString() : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: [p.profile.addressLine1, p.profile.addressLine2].filter(Boolean).join(", "),
      addressLocality: p.profile.city ?? undefined,
      addressRegion: p.profile.state ?? undefined,
      postalCode: p.profile.pincode ?? undefined,
      addressCountry: "IN",
    },
    openingHoursSpecification: p.profile.openingHours
      .filter((h) => !h.closed && h.open && h.close)
      .map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY_MAP[h.day], opens: h.open, closes: h.close })),
    hasMap: p.profile.mapsUrl ?? undefined,
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}
