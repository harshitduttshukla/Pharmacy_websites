/**
 * Proposed launch pricing — a single place to change prices and plan copy.
 *
 * These are PROPOSALS for owner review, not approved billing plans. They do not change the subscription
 * plans or entitlements stored in the database (managed in /admin/plans). Set PRICING_APPROVED=true once the
 * business has approved them to remove the "preview pricing" label.
 */
export type PlanKey = "retail-starter" | "retail-pro" | "hospital";
type Bi = { en: string; hi: string };

export interface ProposedPlan {
  key: PlanKey;
  name: Bi;
  priceYearlyInr: number;
  audience: Bi;
  highlight?: boolean;
  features: Bi[];
}

export const PROPOSED_PLANS: ProposedPlan[] = [
  {
    key: "retail-starter",
    name: { en: "Retail Starter", hi: "रिटेल स्टार्टर" },
    priceYearlyInr: 1499,
    audience: { en: "For a single medical store getting online", hi: "एक मेडिकल स्टोर को ऑनलाइन लाने के लिए" },
    features: [
      { en: "Your pharmacy website (English & Hindi)", hi: "आपकी फार्मेसी वेबसाइट (अंग्रेज़ी और हिंदी)" },
      { en: "Licence, pharmacist and address pages", hi: "लाइसेंस, फार्मासिस्ट और पते की जानकारी" },
      { en: "Up to 1,000 medicines in the stock list", hi: "स्टॉक सूची में 1,000 तक दवाएं" },
      { en: "Excel / CSV stock import", hi: "Excel / CSV से स्टॉक इम्पोर्ट" },
      { en: "Weekly stock publishing with history", hi: "हर हफ्ते स्टॉक पब्लिश, पूरी हिस्ट्री के साथ" },
      { en: "Counter QR code and A4 poster", hi: "काउंटर QR कोड और A4 पोस्टर" },
    ],
  },
  {
    key: "retail-pro",
    name: { en: "Retail Professional", hi: "रिटेल प्रोफेशनल" },
    priceYearlyInr: 2499,
    audience: { en: "For busy stores with staff", hi: "स्टाफ वाले व्यस्त स्टोर के लिए" },
    highlight: true,
    features: [
      { en: "Everything in Retail Starter", hi: "रिटेल स्टार्टर की सभी सुविधाएं" },
      { en: "Up to 5,000 medicines", hi: "5,000 तक दवाएं" },
      { en: "Up to 5 staff logins with permissions", hi: "अनुमतियों के साथ 5 तक स्टाफ लॉगिन" },
      { en: "Manufacturer price-list uploads", hi: "निर्माता प्राइस-लिस्ट अपलोड" },
      { en: "Custom domain readiness (domain cost extra)", hi: "अपने डोमेन की तैयारी (डोमेन का खर्च अलग)" },
    ],
  },
  {
    key: "hospital",
    name: { en: "Hospital Pharmacy", hi: "हॉस्पिटल फार्मेसी" },
    priceYearlyInr: 5999,
    audience: { en: "For hospital and inpatient pharmacies", hi: "हॉस्पिटल और इनपेशेंट फार्मेसी के लिए" },
    features: [
      { en: "Everything in Retail Professional", hi: "रिटेल प्रोफेशनल की सभी सुविधाएं" },
      { en: "PTR / PTC price disclosure table", hi: "PTR / PTC मूल्य सूची" },
      { en: "Medicines, devices and consumables", hi: "दवाएं, उपकरण और कंज्यूमेबल्स" },
      { en: "Up to 20,000 items and 15 staff logins", hi: "20,000 तक आइटम और 15 स्टाफ लॉगिन" },
      { en: "Publication history for every update", hi: "हर अपडेट की पब्लिकेशन हिस्ट्री" },
    ],
  },
];

/** Comparison table rows. `true`/`false` or a short label per plan. */
export const COMPARISON: { label: Bi; values: Record<PlanKey, boolean | Bi> }[] = [
  { label: { en: "Pharmacy website with QR poster", hi: "QR पोस्टर के साथ फार्मेसी वेबसाइट" }, values: { "retail-starter": true, "retail-pro": true, hospital: true } },
  { label: { en: "Licence & pharmacist disclosure", hi: "लाइसेंस और फार्मासिस्ट की जानकारी" }, values: { "retail-starter": true, "retail-pro": true, hospital: true } },
  { label: { en: "Medicines in stock list", hi: "स्टॉक सूची में दवाएं" }, values: { "retail-starter": { en: "1,000", hi: "1,000" }, "retail-pro": { en: "5,000", hi: "5,000" }, hospital: { en: "20,000", hi: "20,000" } } },
  { label: { en: "Excel / CSV import", hi: "Excel / CSV इम्पोर्ट" }, values: { "retail-starter": true, "retail-pro": true, hospital: true } },
  { label: { en: "Staff logins", hi: "स्टाफ लॉगिन" }, values: { "retail-starter": { en: "1", hi: "1" }, "retail-pro": { en: "5", hi: "5" }, hospital: { en: "15", hi: "15" } } },
  { label: { en: "Manufacturer price lists", hi: "निर्माता प्राइस-लिस्ट" }, values: { "retail-starter": false, "retail-pro": true, hospital: true } },
  { label: { en: "PTR / PTC disclosure", hi: "PTR / PTC जानकारी" }, values: { "retail-starter": false, "retail-pro": false, hospital: true } },
  { label: { en: "Custom domain readiness", hi: "अपने डोमेन की तैयारी" }, values: { "retail-starter": false, "retail-pro": true, hospital: true } },
  { label: { en: "Hindi & English website", hi: "हिंदी और अंग्रेज़ी वेबसाइट" }, values: { "retail-starter": true, "retail-pro": true, hospital: true } },
];

export const pricingApproved = () => process.env.PRICING_APPROVED === "true";

export const formatInr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
