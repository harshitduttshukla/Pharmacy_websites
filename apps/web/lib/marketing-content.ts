import type { Lang } from "./i18n";

/**
 * Marketing-site copy in English and Hindi.
 * Rules: no fake testimonials, no government logos, no claims of official approval or guaranteed compliance.
 */
const en = {
  nav: { features: "Features", how: "How it works", pricing: "Pricing", regulatory: "Regulatory", demo: "Live demo", contact: "Contact", login: "Sign in", bookDemo: "Book a demo" },
  hero: {
    eyebrow: "For medical stores & hospital pharmacies in Uttar Pradesh",
    title: "Your pharmacy’s website, licence details and weekly stock list — in one place.",
    sub: "PharmaSetu gives every pharmacy a professional public page with licence and pharmacist details, a searchable medicine availability list updated every week, and a counter QR code for customers.",
    primary: "Book a free demo",
    secondary: "See a live demo pharmacy",
    points: ["Set up in a day", "Import from your billing software", "English & Hindi"],
  },
  strip: [
    { k: "Weekly", v: "stock publication with a clear “last updated” date" },
    { k: "Excel / CSV", v: "import from common billing software exports" },
    { k: "QR poster", v: "A4 counter poster in English and Hindi" },
    { k: "Retail & hospital", v: "MRP for stores, PTR/PTC for hospital pharmacies" },
  ],
  problem: {
    title: "Customers want to know before they visit. Pharmacies need a simple way to tell them.",
    items: [
      { t: "Disclosure takes time", d: "Licence details, pharmacist information and stock lists usually live on paper notices and in billing software — not in one public place." },
      { t: "Stock lists go stale", d: "A list published once and never updated is worse than none. PharmaSetu shows the publication date and flags lists that are overdue." },
      { t: "Websites are hard to maintain", d: "Most medical stores do not have time to run a website. PharmaSetu needs only a weekly review and one click to publish." },
    ],
  },
  featuresTitle: "Everything a pharmacy needs to publish — nothing it should not",
  featuresSub: "Private inventory stays private. Only the fields you publish are ever shown to the public.",
  features: [
    { icon: "globe", t: "Professional pharmacy website", d: "Mobile-first public page with your name, address, hours, call and WhatsApp buttons, map link, and English/Hindi toggle." },
    { icon: "pill", t: "Searchable medicine availability", d: "Visitors search by brand, generic name or manufacturer and see availability from your last published list." },
    { icon: "send", t: "Weekly stock publishing", d: "Review changes, preview exactly what the public will see, then confirm. Each publication is a permanent snapshot." },
    { icon: "sheet", t: "Excel & CSV import", d: "Upload your billing-software export, map columns once, preview errors and duplicates, and import safely in one transaction." },
    { icon: "badge", t: "Licence & pharmacist disclosure", d: "Display Form 20/21 (and other) licence details and registered pharmacist information. Photos only with recorded authorisation." },
    { icon: "qr", t: "Counter QR code & poster", d: "Download PNG, SVG or a print-ready A4 bilingual poster that links to your permanent public page." },
    { icon: "hospital", t: "Hospital pharmacy mode", d: "Publish PTR and PTC alongside MRP for medicines and medical devices when operating as a hospital or inpatient pharmacy." },
    { icon: "users", t: "Staff roles & audit log", d: "Staff can update stock; only the owner or authorised staff can publish. Every change is recorded with who and when." },
    { icon: "check", t: "Disclosure readiness checklist", d: "See what is missing — licence, pharmacist, publication, QR — in a simple checklist. Informational only, not a certification." },
  ],
  how: {
    title: "How it works",
    sub: "From sign-up to a live disclosure page in four steps.",
    steps: [
      { t: "Set up your profile", d: "Add pharmacy details, licences and your registered pharmacist. Upload your logo." },
      { t: "Import your inventory", d: "Upload the Excel or CSV export from your billing software, or add items one by one." },
      { t: "Review & publish weekly", d: "Each week, check what changed, preview the public list and confirm the publication." },
      { t: "Display the QR at your counter", d: "Print the A4 poster. Customers scan it to see your licence details and the latest published stock list." },
    ],
  },
  hospital: {
    title: "Built for hospital and inpatient pharmacies too",
    sub: "Switch on hospital disclosure mode to publish price-to-retailer (PTR) and price-to-consumer (PTC) next to MRP for medicines and devices — with the same weekly snapshot and audit trail.",
    bullets: ["PTR / PTC columns on the public price list", "Separate catalogue view for devices and consumables", "Manufacturer price-list uploads"],
  },
  preview: { title: "A dashboard designed for busy counters", sub: "Large controls, clear states and no clutter. Works on a phone, tablet or the counter computer." },
  pricingTeaser: { title: "Simple yearly plans", sub: "Manual activation in this version — no card required to try the demo.", cta: "See pricing" },
  regulatoryNote: {
    title: "Helping pharmacies publish disclosure information",
    body: "Recent announcements in Uttar Pradesh call for pharmacies to make licence, pharmacist and stock information available to the public. PharmaSetu is a software tool to help you publish that information. It is not affiliated with any government body, does not provide legal advice and does not guarantee compliance.",
    cta: "Read the regulatory summary",
  },
  faqTitle: "Frequently asked questions",
  faq: [
    { q: "Do customers see my purchase prices?", a: "No. Purchase price, batch numbers, suppliers and expiry dates are private. Retail pharmacies publish MRP (and optionally selling price); hospital pharmacies can also publish PTR/PTC." },
    { q: "What happens if I forget to publish one week?", a: "Your page keeps showing the last list with its date, and a clear note that it may be out of date. You also get in-app reminders before the deadline." },
    { q: "Can I import from my billing software?", a: "Yes — most software can export to Excel or CSV. PharmaSetu recognises common column names and lets you map the rest." },
    { q: "Is PharmaSetu approved by the government?", a: "No. PharmaSetu is an independent software product. It helps you publish information; it is your responsibility to confirm current legal requirements with the licensing authority." },
    { q: "Can patients order medicines online?", a: "No. PharmaSetu is a disclosure and availability website only. It has no ordering, payments, prescriptions or medical advice." },
  ],
  cta: { title: "See how your pharmacy page would look", sub: "Book a 20-minute walkthrough, or explore the fictional demo pharmacies now.", primary: "Book a demo", secondary: "Open live demo" },
  footer: {
    tagline: "Pharmacy websites and weekly stock disclosure for Uttar Pradesh.",
    disclaimer: "PharmaSetu is independent software. It is not affiliated with, endorsed by or approved by any government department. Information on pharmacy pages is provided by each pharmacy.",
    product: "Product", company: "Company", legal: "Legal", terms: "Terms", privacy: "Privacy",
  },
  pricing: {
    title: "Pricing",
    sub: "Plans are activated manually by our team in this version. Prices in ₹, exclusive of GST.",
    perMonth: "/month", perYear: "/year", billedYearly: "or", contact: "Contact us to activate",
    unlimited: "Unlimited medicines", upTo: "Up to", meds: "medicines", staff: "staff accounts", branches: "branch(es)",
    note: "All plans include the public website, weekly stock publishing, licence and pharmacist pages, QR poster and the disclosure readiness checklist. Required public disclosures are never removed because of a failed payment — expired plans restrict editing only.",
    features: { excel_import: "Excel / CSV import", hospital_mode: "Hospital PTR/PTC mode", price_lists: "Manufacturer price lists", custom_domain: "Custom domain (on request)", multi_branch: "Multiple branches", staff_accounts: "Staff accounts" } as Record<string, string>,
  },
  demo: {
    title: "Live demo",
    sub: "Explore two fictional pharmacies. All names, addresses, licence numbers, pharmacists, stock and prices are made up for demonstration.",
    publicSites: "Public pharmacy pages",
    logins: "Try the dashboard",
    loginsSub: "Use these shared demo accounts. Demo data may be reset periodically.",
    open: "Open public page",
    signIn: "Sign in as",
  },
  contact: {
    title: "Book a demo",
    sub: "Tell us about your pharmacy and we will call you back. We use these details only to respond to your request.",
    name: "Your name", phone: "Phone", email: "Email (optional)", pharmacyName: "Pharmacy name", city: "City", type: "Pharmacy type", message: "Message (optional)",
    submit: "Request a callback", success: "Thank you! We have received your request and will contact you soon.", choose: "Select…",
  },
};

type Content = typeof en;

const hi: Content = {
  nav: { features: "सुविधाएँ", how: "कैसे काम करता है", pricing: "मूल्य", regulatory: "नियामक जानकारी", demo: "लाइव डेमो", contact: "संपर्क", login: "साइन इन", bookDemo: "डेमो बुक करें" },
  hero: {
    eyebrow: "उत्तर प्रदेश के मेडिकल स्टोर और अस्पताल फार्मेसियों के लिए",
    title: "आपकी फार्मेसी की वेबसाइट, लाइसेंस विवरण और साप्ताहिक स्टॉक सूची — एक ही जगह।",
    sub: "फार्मासेतु हर फार्मेसी को एक पेशेवर सार्वजनिक पेज देता है — लाइसेंस और फार्मासिस्ट विवरण, हर सप्ताह अपडेट होने वाली खोजने योग्य दवा उपलब्धता सूची, और ग्राहकों के लिए काउंटर QR कोड।",
    primary: "मुफ़्त डेमो बुक करें",
    secondary: "डेमो फार्मेसी देखें",
    points: ["एक दिन में सेटअप", "बिलिंग सॉफ़्टवेयर से इम्पोर्ट", "हिंदी और अंग्रेज़ी"],
  },
  strip: [
    { k: "साप्ताहिक", v: "स्टॉक प्रकाशन, स्पष्ट “अंतिम अपडेट” तारीख के साथ" },
    { k: "Excel / CSV", v: "सामान्य बिलिंग सॉफ़्टवेयर से इम्पोर्ट" },
    { k: "QR पोस्टर", v: "हिंदी और अंग्रेज़ी में A4 काउंटर पोस्टर" },
    { k: "रिटेल और अस्पताल", v: "स्टोर के लिए MRP, अस्पताल फार्मेसी के लिए PTR/PTC" },
  ],
  problem: {
    title: "ग्राहक आने से पहले जानना चाहते हैं। फार्मेसियों को उन्हें बताने का आसान तरीका चाहिए।",
    items: [
      { t: "जानकारी देना समय लेता है", d: "लाइसेंस, फार्मासिस्ट और स्टॉक की जानकारी आमतौर पर कागज़ी नोटिस और बिलिंग सॉफ़्टवेयर में रहती है — किसी एक सार्वजनिक जगह पर नहीं।" },
      { t: "स्टॉक सूची पुरानी हो जाती है", d: "एक बार प्रकाशित और फिर कभी अपडेट न की गई सूची भ्रम पैदा करती है। फार्मासेतु प्रकाशन तारीख दिखाता है और पुरानी सूची पर चेतावनी देता है।" },
      { t: "वेबसाइट संभालना मुश्किल है", d: "ज़्यादातर मेडिकल स्टोर के पास वेबसाइट चलाने का समय नहीं होता। फार्मासेतु में सिर्फ़ साप्ताहिक समीक्षा और एक क्लिक में प्रकाशन।" },
    ],
  },
  featuresTitle: "फार्मेसी को जो प्रकाशित करना है, वह सब — और जो नहीं करना, वह कुछ नहीं",
  featuresSub: "निजी इन्वेंटरी निजी रहती है। जनता को केवल वही दिखता है जो आप प्रकाशित करते हैं।",
  features: [
    { icon: "globe", t: "पेशेवर फार्मेसी वेबसाइट", d: "मोबाइल-फ्रेंडली सार्वजनिक पेज — नाम, पता, समय, कॉल व WhatsApp बटन, मैप लिंक और हिंदी/अंग्रेज़ी विकल्प।" },
    { icon: "pill", t: "खोजने योग्य दवा उपलब्धता", d: "आगंतुक ब्रांड, जेनेरिक नाम या निर्माता से खोजते हैं और आपकी अंतिम प्रकाशित सूची से उपलब्धता देखते हैं।" },
    { icon: "send", t: "साप्ताहिक स्टॉक प्रकाशन", d: "बदलाव देखें, जनता को दिखने वाली सूची का पूर्वावलोकन करें, फिर पुष्टि करें। हर प्रकाशन एक स्थायी स्नैपशॉट है।" },
    { icon: "sheet", t: "Excel और CSV इम्पोर्ट", d: "बिलिंग सॉफ़्टवेयर की फ़ाइल अपलोड करें, कॉलम मिलाएँ, त्रुटियाँ और डुप्लिकेट देखें, और सुरक्षित रूप से इम्पोर्ट करें।" },
    { icon: "badge", t: "लाइसेंस और फार्मासिस्ट जानकारी", d: "फ़ॉर्म 20/21 (व अन्य) लाइसेंस और पंजीकृत फार्मासिस्ट की जानकारी दिखाएँ। फ़ोटो केवल दर्ज अनुमति के बाद।" },
    { icon: "qr", t: "काउंटर QR कोड और पोस्टर", d: "PNG, SVG या प्रिंट के लिए तैयार द्विभाषी A4 पोस्टर डाउनलोड करें।" },
    { icon: "hospital", t: "अस्पताल फार्मेसी मोड", d: "अस्पताल या इनपेशेंट फार्मेसी के रूप में दवाओं और चिकित्सा उपकरणों के लिए MRP के साथ PTR और PTC प्रकाशित करें।" },
    { icon: "users", t: "स्टाफ़ भूमिकाएँ और ऑडिट लॉग", d: "स्टाफ़ स्टॉक अपडेट कर सकता है; केवल मालिक या अधिकृत स्टाफ़ प्रकाशित कर सकता है। हर बदलाव दर्ज होता है।" },
    { icon: "check", t: "डिस्क्लोज़र रेडीनेस चेकलिस्ट", d: "क्या बाकी है — लाइसेंस, फार्मासिस्ट, प्रकाशन, QR — एक सरल चेकलिस्ट में देखें। केवल जानकारी के लिए, कोई प्रमाणपत्र नहीं।" },
  ],
  how: {
    title: "कैसे काम करता है",
    sub: "साइन-अप से लाइव पेज तक चार आसान चरण।",
    steps: [
      { t: "प्रोफ़ाइल सेट करें", d: "फार्मेसी विवरण, लाइसेंस और पंजीकृत फार्मासिस्ट जोड़ें। अपना लोगो अपलोड करें।" },
      { t: "इन्वेंटरी इम्पोर्ट करें", d: "बिलिंग सॉफ़्टवेयर की Excel या CSV फ़ाइल अपलोड करें, या एक-एक करके दवाएँ जोड़ें।" },
      { t: "हर सप्ताह समीक्षा और प्रकाशन", d: "हर सप्ताह बदलाव देखें, सार्वजनिक सूची का पूर्वावलोकन करें और प्रकाशन की पुष्टि करें।" },
      { t: "काउंटर पर QR लगाएँ", d: "A4 पोस्टर प्रिंट करें। ग्राहक स्कैन करके लाइसेंस विवरण और नवीनतम स्टॉक सूची देखते हैं।" },
    ],
  },
  hospital: {
    title: "अस्पताल और इनपेशेंट फार्मेसियों के लिए भी",
    sub: "अस्पताल डिस्क्लोज़र मोड चालू करें और दवाओं व उपकरणों के लिए MRP के साथ PTR (रिटेलर मूल्य) और PTC (उपभोक्ता मूल्य) प्रकाशित करें — उसी साप्ताहिक स्नैपशॉट और ऑडिट के साथ।",
    bullets: ["सार्वजनिक मूल्य सूची में PTR / PTC कॉलम", "उपकरण और उपभोग्य सामग्री के लिए अलग दृश्य", "निर्माता मूल्य-सूची अपलोड"],
  },
  preview: { title: "व्यस्त काउंटर के लिए बना डैशबोर्ड", sub: "बड़े बटन, स्पष्ट स्थिति और कोई भीड़-भाड़ नहीं। फ़ोन, टैबलेट या काउंटर कंप्यूटर पर चलता है।" },
  pricingTeaser: { title: "सरल वार्षिक प्लान", sub: "इस संस्करण में मैन्युअल सक्रियण — डेमो देखने के लिए कोई कार्ड नहीं चाहिए।", cta: "मूल्य देखें" },
  regulatoryNote: {
    title: "फार्मेसियों को जानकारी प्रकाशित करने में मदद",
    body: "उत्तर प्रदेश में हाल की घोषणाओं में फार्मेसियों से लाइसेंस, फार्मासिस्ट और स्टॉक की जानकारी जनता को उपलब्ध कराने की अपेक्षा की गई है। फार्मासेतु यह जानकारी प्रकाशित करने का एक सॉफ़्टवेयर टूल है। यह किसी सरकारी संस्था से संबद्ध नहीं है, कानूनी सलाह नहीं देता और अनुपालन की गारंटी नहीं देता।",
    cta: "नियामक सारांश पढ़ें",
  },
  faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
  faq: [
    { q: "क्या ग्राहक मेरी ख़रीद कीमत देखेंगे?", a: "नहीं। ख़रीद मूल्य, बैच नंबर, सप्लायर और एक्सपायरी तारीख निजी हैं। रिटेल फार्मेसी MRP (और वैकल्पिक बिक्री मूल्य) दिखाती है; अस्पताल फार्मेसी PTR/PTC भी दिखा सकती है।" },
    { q: "अगर मैं किसी सप्ताह प्रकाशित करना भूल जाऊँ?", a: "आपका पेज अंतिम सूची उसकी तारीख के साथ दिखाता रहेगा, और साफ़ नोट रहेगा कि यह पुरानी हो सकती है। समय सीमा से पहले ऐप में रिमाइंडर भी मिलते हैं।" },
    { q: "क्या मैं बिलिंग सॉफ़्टवेयर से इम्पोर्ट कर सकता हूँ?", a: "हाँ — ज़्यादातर सॉफ़्टवेयर Excel या CSV में एक्सपोर्ट करते हैं। फार्मासेतु सामान्य कॉलम नाम पहचानता है और बाकी आप मिला सकते हैं।" },
    { q: "क्या फार्मासेतु सरकार द्वारा अनुमोदित है?", a: "नहीं। फार्मासेतु एक स्वतंत्र सॉफ़्टवेयर है। वर्तमान कानूनी आवश्यकताओं की पुष्टि लाइसेंसिंग प्राधिकरण से करना आपकी ज़िम्मेदारी है।" },
    { q: "क्या मरीज़ ऑनलाइन दवा मँगा सकते हैं?", a: "नहीं। फार्मासेतु केवल जानकारी और उपलब्धता की वेबसाइट है। इसमें ऑर्डर, भुगतान, पर्चे या चिकित्सा सलाह नहीं है।" },
  ],
  cta: { title: "देखें आपकी फार्मेसी का पेज कैसा दिखेगा", sub: "20 मिनट का डेमो बुक करें, या अभी काल्पनिक डेमो फार्मेसियाँ देखें।", primary: "डेमो बुक करें", secondary: "लाइव डेमो खोलें" },
  footer: {
    tagline: "उत्तर प्रदेश के लिए फार्मेसी वेबसाइट और साप्ताहिक स्टॉक प्रकटीकरण।",
    disclaimer: "फार्मासेतु एक स्वतंत्र सॉफ़्टवेयर है। यह किसी सरकारी विभाग से संबद्ध, समर्थित या अनुमोदित नहीं है। फार्मेसी पेजों की जानकारी संबंधित फार्मेसी द्वारा दी जाती है।",
    product: "उत्पाद", company: "कंपनी", legal: "कानूनी", terms: "शर्तें", privacy: "गोपनीयता",
  },
  pricing: {
    title: "मूल्य",
    sub: "इस संस्करण में प्लान हमारी टीम द्वारा मैन्युअल रूप से सक्रिय किए जाते हैं। कीमतें ₹ में, GST अतिरिक्त।",
    perMonth: "/माह", perYear: "/वर्ष", billedYearly: "या", contact: "सक्रिय करने के लिए संपर्क करें",
    unlimited: "असीमित दवाएँ", upTo: "अधिकतम", meds: "दवाएँ", staff: "स्टाफ़ खाते", branches: "शाखा",
    note: "सभी प्लान में सार्वजनिक वेबसाइट, साप्ताहिक स्टॉक प्रकाशन, लाइसेंस व फार्मासिस्ट पेज, QR पोस्टर और रेडीनेस चेकलिस्ट शामिल हैं। भुगतान न होने पर आवश्यक सार्वजनिक जानकारी कभी नहीं हटाई जाती — केवल संपादन सीमित होता है।",
    features: { excel_import: "Excel / CSV इम्पोर्ट", hospital_mode: "अस्पताल PTR/PTC मोड", price_lists: "निर्माता मूल्य सूचियाँ", custom_domain: "कस्टम डोमेन (अनुरोध पर)", multi_branch: "एकाधिक शाखाएँ", staff_accounts: "स्टाफ़ खाते" },
  },
  demo: {
    title: "लाइव डेमो",
    sub: "दो काल्पनिक फार्मेसियाँ देखें। सभी नाम, पते, लाइसेंस नंबर, फार्मासिस्ट, स्टॉक और कीमतें केवल प्रदर्शन के लिए हैं।",
    publicSites: "सार्वजनिक फार्मेसी पेज",
    logins: "डैशबोर्ड आज़माएँ",
    loginsSub: "ये साझा डेमो खाते इस्तेमाल करें। डेमो डेटा समय-समय पर रीसेट हो सकता है।",
    open: "सार्वजनिक पेज खोलें",
    signIn: "इस रूप में साइन इन",
  },
  contact: {
    title: "डेमो बुक करें",
    sub: "अपनी फार्मेसी के बारे में बताएँ, हम आपको कॉल करेंगे। ये जानकारी केवल आपके अनुरोध का जवाब देने के लिए उपयोग होती है।",
    name: "आपका नाम", phone: "फ़ोन", email: "ईमेल (वैकल्पिक)", pharmacyName: "फार्मेसी का नाम", city: "शहर", type: "फार्मेसी का प्रकार", message: "संदेश (वैकल्पिक)",
    submit: "कॉल-बैक का अनुरोध करें", success: "धन्यवाद! हमें आपका अनुरोध मिल गया है, हम जल्द संपर्क करेंगे।", choose: "चुनें…",
  },
};

export const marketing: Record<Lang, Content> = { en, hi };
export type MarketingContent = Content;
