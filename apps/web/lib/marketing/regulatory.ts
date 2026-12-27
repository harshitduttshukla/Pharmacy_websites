/**
 * Sources for the Uttar Pradesh disclosure information shown on the marketing site.
 *
 * Status at the time of writing (December 2026): the official order text could NOT be accessed — the UP
 * information department press-release PDF linked by other sites returned HTTP 404 and fsda.up.gov.in did
 * not resolve. The site therefore presents the requirements as "reported" and links news coverage as
 * secondary sources. Once someone verifies the official document, set FSDA_OFFICIAL_DOC_URL (and optionally
 * FSDA_OFFICIAL_DOC_TITLE) — the site then links it prominently.
 */
export function officialDocument(): { url: string; title: string } | null {
  const url = process.env.FSDA_OFFICIAL_DOC_URL?.trim();
  if (!url || !/^https:\/\//.test(url)) return null;
  return { url, title: process.env.FSDA_OFFICIAL_DOC_TITLE?.trim() || "Official FSDA order / press release" };
}

/** Secondary (news) sources found in December 2026. Not official documents. */
export const NEWS_SOURCES = [
  { label: "UNI — UP pharmacies and drug price disclosure (October 2026)", url: "https://www.uniindia.com/north-india/admin-up-drug-prices-websites/204706" },
  { label: "Medical Dialogues — UP directs hospital pharmacies to display purchase and selling prices", url: "https://medicaldialogues.in/news/industry/pharma/up-directs-hospital-pharmacies-to-display-medicine-purchase-selling-prices-launches-statewide-drive-185260" },
  { label: "Aaj Tak — UP FSDA pharmacy transparency (Hindi, October 2026)", url: "https://www.aajtak.in/uttar-pradesh/story/uttar-pradesh-fsda-pharmacy-transparency-pricing-website-ntc-dhrj-rpti-2662219-2026-10-05" },
] as const;

export const REGULATORY_LAST_REVIEWED = "2026-12-27";
