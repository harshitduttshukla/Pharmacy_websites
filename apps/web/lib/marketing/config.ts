import "server-only";

/**
 * Business configuration for the marketing site. Everything here comes from environment variables so that
 * no contact detail, founder detail or official link is ever invented in code. Unset values hide the
 * related UI (e.g. no WhatsApp button without a real number).
 */
const val = (k: string) => {
  const v = process.env[k]?.trim();
  return v ? v : null;
};

export interface BusinessConfig {
  companyName: string;
  legalName: string | null;
  address: string | null;
  email: string | null;
  phone: string | null;
  /** Digits only, with country code, e.g. 919876543210 */
  whatsapp: string | null;
  supportHours: { en: string; hi: string } | null;
  founder: { name: string; role: string | null; bio: { en: string; hi: string }; photoUrl: string | null } | null;
}

export function getBusinessConfig(): BusinessConfig {
  const wa = val("BUSINESS_WHATSAPP_NUMBER")?.replace(/\D/g, "") ?? null;
  const founderName = val("FOUNDER_NAME");
  const founderBio = val("FOUNDER_BIO");
  return {
    companyName: val("BUSINESS_NAME") ?? "PharmaSetu",
    legalName: val("BUSINESS_LEGAL_NAME"),
    address: val("BUSINESS_ADDRESS"),
    email: val("BUSINESS_EMAIL"),
    phone: val("BUSINESS_PHONE"),
    whatsapp: wa && wa.length >= 10 && wa.length <= 15 ? wa : null,
    supportHours: val("BUSINESS_SUPPORT_HOURS") ? { en: val("BUSINESS_SUPPORT_HOURS")!, hi: val("BUSINESS_SUPPORT_HOURS_HI") ?? val("BUSINESS_SUPPORT_HOURS")! } : null,
    founder:
      founderName && founderBio
        ? { name: founderName, role: val("FOUNDER_ROLE"), bio: { en: founderBio, hi: val("FOUNDER_BIO_HI") ?? founderBio }, photoUrl: val("FOUNDER_PHOTO_URL") }
        : null,
  };
}

export const WHATSAPP_MESSAGE = {
  en: "Hello, I own a medical store and would like to see a PharmaSetu website demo.",
  hi: "नमस्ते, मेरा एक मेडिकल स्टोर है। मैं PharmaSetu वेबसाइट का डेमो देखना चाहता हूं।",
} as const;

export function whatsappLink(number: string, lang: "en" | "hi") {
  return `https://wa.me/${number}?text=${encodeURIComponent(WHATSAPP_MESSAGE[lang])}`;
}

/** Demo pharmacy used for marketing visuals (fictional, noindex). */
export const DEMO_RETAIL_SLUG = "aarogya-medical-store";
export const DEMO_HOSPITAL_SLUG = "citycare-hospital-pharmacy";
