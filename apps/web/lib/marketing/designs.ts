/**
 * Website designs shown on the marketing site.
 *
 * Only "classic" is the layout that the live public pharmacy site (/p/[slug]) uses today. The other designs
 * are rendered previews of planned layouts and are always labelled "Design preview" — selecting one records
 * the customer's preference in their preview request; it does not change a live website.
 */
export type DesignKey = "classic" | "modern" | "premium" | "hospital";
type Bi = { en: string; hi: string };

export interface DesignDef {
  key: DesignKey;
  name: Bi;
  desc: Bi;
  bestFor: Bi;
  live: boolean;
  defaultColor: string;
}

export const DESIGNS: DesignDef[] = [
  {
    key: "classic",
    name: { en: "Classic Pharmacy", hi: "क्लासिक फार्मेसी" },
    desc: { en: "A clear, trusted layout with your store details up front and the stock list one tap away.", hi: "साफ़ और भरोसेमंद लेआउट — स्टोर की जानकारी सबसे ऊपर और स्टॉक सूची एक टैप पर।" },
    bestFor: { en: "Neighbourhood medical stores", hi: "मोहल्ले के मेडिकल स्टोर" },
    live: true,
    defaultColor: "#075E45",
  },
  {
    key: "modern",
    name: { en: "Modern Medical", hi: "मॉडर्न मेडिकल" },
    desc: { en: "Search-first and airy, with category chips and medicine cards that feel like an app.", hi: "सर्च पहले, खुला डिज़ाइन — कैटेगरी चिप्स और ऐप जैसे दवा कार्ड।" },
    bestFor: { en: "Busy stores with a large range", hi: "बड़ी रेंज वाले व्यस्त स्टोर" },
    live: false,
    defaultColor: "#0F766E",
  },
  {
    key: "premium",
    name: { en: "Premium Healthcare", hi: "प्रीमियम हेल्थकेयर" },
    desc: { en: "A darker, elegant look for wellness stores and pharmacies that want to stand out.", hi: "वेलनेस स्टोर और अलग दिखना चाहने वाली फार्मेसी के लिए गहरा, शानदार लुक।" },
    bestFor: { en: "Premium and wellness pharmacies", hi: "प्रीमियम और वेलनेस फार्मेसी" },
    live: false,
    defaultColor: "#1E3A5F",
  },
  {
    key: "hospital",
    name: { en: "Hospital Pharmacy", hi: "हॉस्पिटल फार्मेसी" },
    desc: { en: "Structured and table-led, with PTR / PTC prices, devices and a 24-hour information bar.", hi: "टेबल वाला व्यवस्थित डिज़ाइन — PTR / PTC कीमतें, उपकरण और 24 घंटे की जानकारी पट्टी।" },
    bestFor: { en: "Hospital and inpatient pharmacies", hi: "हॉस्पिटल और इनपेशेंट फार्मेसी" },
    live: false,
    defaultColor: "#1D4ED8",
  },
];

export const BRAND_COLORS = [
  { value: "#075E45", name: { en: "Forest green", hi: "गहरा हरा" } },
  { value: "#0F766E", name: { en: "Teal", hi: "टील" } },
  { value: "#1D4ED8", name: { en: "Blue", hi: "नीला" } },
  { value: "#1E3A5F", name: { en: "Navy", hi: "नेवी" } },
  { value: "#9F1239", name: { en: "Maroon", hi: "मैरून" } },
  { value: "#C2410C", name: { en: "Saffron", hi: "केसरिया" } },
] as const;

export const isDesignKey = (v: unknown): v is DesignKey => DESIGNS.some((d) => d.key === v);
export const getDesign = (k: DesignKey) => DESIGNS.find((d) => d.key === k)!;

/** Labels used inside the rendered preview. Medicines are generic, fictional sample entries. */
export const PREVIEW_TEXT = {
  en: {
    nav: ["Medicines", "Licences", "Pharmacist", "Contact"],
    navHospital: ["Medicines", "Devices", "Price list", "Contact"],
    open: "Open today · 9:00 AM – 10:00 PM",
    open24: "Pharmacy open 24 hours",
    call: "Call",
    whatsapp: "WhatsApp",
    directions: "Directions",
    search: "Search medicines by name or salt",
    stockTitle: "Medicine availability",
    updated: "Stock updated this week",
    inStock: "In stock",
    low: "Low stock",
    out: "Out of stock",
    licence: "Drug licence",
    licenceNo: "Licence no. shown here",
    pharmacist: "Registered pharmacist",
    pharmacistName: "Pharmacist name",
    regNo: "Reg. no. shown here",
    address: "Address on licence",
    categories: ["Pain & fever", "Diabetes", "Vitamins", "Baby care", "Devices"],
    priceTitle: "Medicine price list",
    cols: ["Item", "MRP", "PTR", "PTC"],
    sample: "Sample preview — all details are placeholders",
    tagline: "Your trusted neighbourhood pharmacy",
    taglineHospital: "In-house pharmacy for patients and visitors",
    storeFallback: "Your Medical Store",
    cityFallback: "Your city",
  },
  hi: {
    nav: ["दवाएं", "लाइसेंस", "फार्मासिस्ट", "संपर्क"],
    navHospital: ["दवाएं", "उपकरण", "मूल्य सूची", "संपर्क"],
    open: "आज खुला · सुबह 9:00 – रात 10:00",
    open24: "फार्मेसी 24 घंटे खुली",
    call: "कॉल",
    whatsapp: "WhatsApp",
    directions: "रास्ता",
    search: "नाम या साल्ट से दवा खोजें",
    stockTitle: "दवाओं की उपलब्धता",
    updated: "स्टॉक इस हफ्ते अपडेट हुआ",
    inStock: "उपलब्ध",
    low: "कम स्टॉक",
    out: "स्टॉक में नहीं",
    licence: "ड्रग लाइसेंस",
    licenceNo: "लाइसेंस नंबर यहां दिखेगा",
    pharmacist: "पंजीकृत फार्मासिस्ट",
    pharmacistName: "फार्मासिस्ट का नाम",
    regNo: "रजि. नंबर यहां दिखेगा",
    address: "लाइसेंस वाला पता",
    categories: ["दर्द व बुखार", "डायबिटीज़", "विटामिन", "बेबी केयर", "उपकरण"],
    priceTitle: "दवाओं की मूल्य सूची",
    cols: ["आइटम", "MRP", "PTR", "PTC"],
    sample: "सैंपल प्रीव्यू — सभी जानकारी उदाहरण है",
    tagline: "आपकी भरोसेमंद मोहल्ले की फार्मेसी",
    taglineHospital: "मरीज़ों और परिजनों के लिए अस्पताल की फार्मेसी",
    storeFallback: "आपका मेडिकल स्टोर",
    cityFallback: "आपका शहर",
  },
} as const;

export const PREVIEW_MEDICINES = [
  { name: "Paracetamol 500 mg", form: "Tablet · 10", status: "in" as const, mrp: "25.00", ptr: "17.80", ptc: "22.50" },
  { name: "Cetirizine 10 mg", form: "Tablet · 10", status: "in" as const, mrp: "35.00", ptr: "24.10", ptc: "31.50" },
  { name: "ORS Sachet 21.8 g", form: "Sachet", status: "low" as const, mrp: "22.00", ptr: "15.40", ptc: "20.00" },
  { name: "Metformin 500 mg", form: "Tablet · 10", status: "in" as const, mrp: "48.00", ptr: "33.20", ptc: "43.00" },
  { name: "Digital thermometer", form: "Device", status: "out" as const, mrp: "250.00", ptr: "172.00", ptc: "225.00" },
];
