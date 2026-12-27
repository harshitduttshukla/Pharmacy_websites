import { computeFreshness, isThemeKey, type ItemKind, type PublicMedicine, type ThemeKey } from "@pharmasetu/shared";
import type { HomeData, SiteModel } from "@/components/pharmacy/site/model";
import { dictionaries, type Lang } from "@/lib/i18n";
import { safeColor } from "@/lib/utils";

/**
 * A complete, clearly fictional pharmacy used by the marketing preview generator. Nothing here is stored: the
 * visitor's store name, city and choices only travel in the preview frame's URL and are never saved or indexed.
 */
type Row = [brand: string, generic: string | null, category: string, kind: ItemKind, strength: string | null, form: string, pack: string, mrp: number, rx: boolean, avail?: "LOW_STOCK" | "OUT_OF_STOCK"];

const ROWS: Row[] = [
  ["Paracetamol 650 mg Tablet", "Paracetamol", "Pain & Fever", "MEDICINE", "650 mg", "Tablet", "Strip of 15", 32, false],
  ["Cetirizine 10 mg Tablet", "Cetirizine", "Allergy & Cold", "MEDICINE", "10 mg", "Tablet", "Strip of 10", 22, false],
  ["Amoxicillin 500 mg Capsule", "Amoxicillin", "Antibiotics", "MEDICINE", "500 mg", "Capsule", "Strip of 10", 85, true],
  ["Metformin 500 mg Tablet", "Metformin", "Diabetes Care", "MEDICINE", "500 mg", "Tablet", "Strip of 20", 48, true],
  ["Amlodipine 5 mg Tablet", "Amlodipine", "Heart & Blood Pressure", "MEDICINE", "5 mg", "Tablet", "Strip of 15", 45, true],
  ["Cough Syrup (Sample)", "Dextromethorphan", "Allergy & Cold", "MEDICINE", "10 mg/5 ml", "Syrup", "Bottle of 100 ml", 110, false, "LOW_STOCK"],
  ["Oral Rehydration Salts", "ORS (WHO formula)", "Digestive Care", "MEDICINE", null, "Sachet", "21 g sachet", 20, false],
  ["Pantoprazole 40 mg Tablet", "Pantoprazole", "Digestive Care", "MEDICINE", "40 mg", "Tablet", "Strip of 15", 95, true],
  ["Vitamin D3 Capsule", "Cholecalciferol", "Vitamins & Supplements", "HEALTHCARE", "60,000 IU", "Capsule", "Strip of 4", 120, false],
  ["Antiseptic Liquid", "Chloroxylenol", "First Aid", "HEALTHCARE", "4.8% w/v", "Liquid", "Bottle of 250 ml", 125, false],
  ["Digital Thermometer", null, "Medical Devices", "DEVICE", null, "Device", "1 unit", 249, false],
  ["Blood Pressure Monitor", null, "Medical Devices", "DEVICE", null, "Device", "1 unit", 2299, false, "LOW_STOCK"],
  ["Moisturising Lotion", null, "Personal Care", "HEALTHCARE", null, "Lotion", "Bottle of 200 ml", 245, false],
  ["Adhesive Bandage Strips", null, "First Aid", "HEALTHCARE", null, "Device", "Pack of 20", 30, false],
  ["Baby Rash Cream", "Zinc Oxide", "Baby Care", "HEALTHCARE", null, "Cream", "Tube of 50 g", 140, false],
  ["Azithromycin 500 mg Tablet", "Azithromycin", "Antibiotics", "MEDICINE", "500 mg", "Tablet", "Strip of 3", 120, true, "OUT_OF_STOCK"],
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function sampleMedicines(hospital: boolean): PublicMedicine[] {
  return ROWS.map(([brandName, genericName, category, kind, strength, dosageForm, packSize, mrp, rx, avail], i) => ({
    slug: slug(brandName),
    sku: `SAMPLE-${String(i + 1).padStart(3, "0")}`,
    brandName,
    genericName,
    manufacturer: i % 2 ? "Sample Remedies (fictional)" : "Example Pharma (fictional)",
    category,
    categorySlug: slug(category),
    kind,
    strength,
    dosageForm,
    packSize,
    prescriptionRequired: rx,
    mrp: mrp.toFixed(2),
    sellingPrice: mrp.toFixed(2),
    ...(hospital ? { ptr: (mrp * 0.72).toFixed(2), ptc: (mrp * 0.8).toFixed(2) } : {}),
    availability: avail ?? "IN_STOCK",
    imageUrl: null,
  }));
}

export interface PreviewInput {
  name?: string | null;
  city?: string | null;
  theme?: string | null;
  color?: string | null;
  type?: string | null;
  lang: Lang;
}

export function buildMockSite(input: PreviewInput): { m: SiteModel; data: HomeData } {
  const lang = input.lang;
  const t = dictionaries[lang];
  const hospital = Boolean(input.type && input.type !== "RETAIL");
  const theme: ThemeKey = isThemeKey(input.theme) ? input.theme : hospital ? "hospital" : "classic";
  const name = input.name?.trim().slice(0, 120) || (lang === "hi" ? "आपका मेडिकल स्टोर" : "Your Medical Store");
  const city = input.city?.trim().slice(0, 80) || (lang === "hi" ? "आपका शहर" : "Your city");
  const items = sampleMedicines(hospital);
  const now = new Date();
  // Published "this morning" so the freshness banner reads as current.
  const published = new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString();
  const counts = { inStock: items.filter((i) => i.availability === "IN_STOCK").length, low: items.filter((i) => i.availability === "LOW_STOCK").length };
  const cats = new Map<string, number>();
  for (const i of items) cats.set(i.category!, (cats.get(i.category!) ?? 0) + 1);
  const hours = hospital
    ? (["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const).map((day) => ({ day, open: "00:00", close: "23:59", closed: false }))
    : [...(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const).map((day) => ({ day, open: "08:30", close: "21:30", closed: false })), { day: "Sun" as const, open: "09:00", close: "13:30", closed: false }];
  const sample = lang === "hi" ? "(नमूना)" : "(sample)";
  const m: SiteModel = {
    theme,
    previewing: false,
    mock: true,
    slug: "preview",
    base: "#",
    themeParam: null,
    name,
    tagline: lang === "hi" ? `दवाएं और रोज़मर्रा की स्वास्थ्य ज़रूरतें · ${city}` : `Medicines and everyday healthcare · ${city}`,
    heading: lang === "hi" ? `${city} में आपकी भरोसेमंद फार्मेसी` : `Your trusted pharmacy in ${city}`,
    description:
      lang === "hi"
        ? "आने से पहले देखें कि कौन-सी दवाएं उपलब्ध हैं, हमारे लाइसेंस और पंजीकृत फार्मासिस्ट की जानकारी। स्टॉक सूची हर हफ्ते प्रकाशित होती है।"
        : "Check which medicines we have, our licence details and our registered pharmacist before you visit. Our stock list is published every week.",
    about:
      lang === "hi"
        ? `${name} ${city} का एक मेडिकल स्टोर है। यह एक नमूना प्रीव्यू है — लाइसेंस, फार्मासिस्ट, कीमतें और स्टॉक काल्पनिक हैं।`
        : `${name} is a medical store in ${city}. This is a sample preview: the licences, pharmacist, prices and stock shown are fictional.`,
    logoUrl: null,
    coverUrl: hospital ? "/images/pharmasetu/hospital-pharmacy.webp" : theme === "modern" ? "/images/pharmasetu/modern-pharmacy-interior.webp" : "/images/pharmasetu/storefront-varanasi.webp",
    gallery: [
      { url: "/images/pharmasetu/store-interior.webp", caption: lang === "hi" ? "स्टोर के अंदर (उदाहरण फ़ोटो)" : "Inside the store (illustrative photo)" },
      { url: "/images/pharmasetu/shelves-closeup.webp", caption: lang === "hi" ? "दवाओं की अलमारियां (उदाहरण फ़ोटो)" : "Medicine shelves (illustrative photo)" },
      { url: "/images/pharmasetu/counter-standee-poster.webp", caption: lang === "hi" ? "काउंटर QR स्टैंड (उदाहरण फ़ोटो)" : "Counter QR standee (illustrative photo)" },
    ],
    phone: null,
    whatsapp: null,
    email: null,
    address: lang === "hi" ? `आपकी दुकान का पता ${sample}, ${city}, उत्तर प्रदेश` : `Your shop address ${sample}, ${city}, Uttar Pradesh`,
    city,
    mapsUrl: null,
    hours,
    licenceHolder: name,
    licences: [
      { licenceType: "FORM_20", licenceTypeLabel: "Form 20", licenceNumber: "SAMPLE-20-0000", holderName: name, issuingAuthority: null, issueDate: null, validUntil: null, premisesAddress: city },
      { licenceType: "FORM_21", licenceTypeLabel: "Form 21", licenceNumber: "SAMPLE-21-0000", holderName: name, issuingAuthority: null, issueDate: null, validUntil: null, premisesAddress: city },
    ],
    pharmacists: [{ fullName: lang === "hi" ? "आपके फार्मासिस्ट का नाम" : "Your pharmacist’s name", registrationNumber: "SAMPLE-REG-0000", stateCouncil: lang === "hi" ? "राज्य फार्मेसी काउंसिल (नमूना)" : "State Pharmacy Council (sample)", qualification: "D.Pharm", photoUrl: null }],
    publication: { id: "preview", publishedAt: published, itemCount: items.length, inStockCount: counts.inStock, lowStockCount: counts.low, outOfStockCount: items.length - counts.inStock - counts.low, hospitalDisclosure: hospital, showStockQuantity: false },
    freshness: computeFreshness(published, now),
    categories: [...cats.entries()].map(([n, count]) => ({ name: n, slug: slug(n), count })),
    isDemo: true,
    isHospital: hospital,
    priceListCount: 0,
    primary: safeColor(input.color, hospital ? "#1D4ED8" : "#0E5A52"),
    secondary: hospital ? "#0F172A" : "#1F2D2A",
    lang,
    t,
  };
  return {
    m,
    data: {
      featured: hospital ? items : items.filter((i) => i.kind === "MEDICINE"),
      essentials: items.filter((i) => i.kind !== "MEDICINE"),
    },
  };
}
