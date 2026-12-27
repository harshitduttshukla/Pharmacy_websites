import type { Lang } from "@/lib/i18n";
import { PROPOSED_PLANS, pricingApproved } from "@/lib/marketing/pricing";
import { SITE_URL } from "@/lib/utils";

/** Serialises JSON-LD safely (no `</script>` break-out). */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** SoftwareApplication schema. Offers are only included once pricing is approved; no ratings are claimed. */
export function softwareApplicationLd(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PharmaSetu",
    url: SITE_URL,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: ["en-IN", "hi-IN"],
    description:
      lang === "hi"
        ? "उत्तर प्रदेश के मेडिकल स्टोर और हॉस्पिटल फार्मेसी के लिए वेबसाइट, साप्ताहिक स्टॉक सूची और काउंटर QR कोड।"
        : "Pharmacy websites, weekly medicine stock publishing and counter QR codes for medical stores and hospital pharmacies in Uttar Pradesh.",
    areaServed: { "@type": "State", name: "Uttar Pradesh" },
    ...(pricingApproved()
      ? {
          offers: PROPOSED_PLANS.map((p) => ({
            "@type": "Offer",
            name: p.name.en,
            price: p.priceMonthlyInr,
            priceCurrency: "INR",
            url: `${SITE_URL}/pricing`,
          })),
        }
      : {}),
  };
}

export function breadcrumbLd(items: { href: string; label: string }[], home = "Home") {
  const all = [{ href: "/", label: home }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: `${SITE_URL}${it.href === "/" ? "" : it.href}` })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
}
