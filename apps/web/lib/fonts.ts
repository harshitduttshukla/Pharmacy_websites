import localFont from "next/font/local";

/** Critical latin subsets, preloaded with size-adjusted fallbacks to keep LCP and CLS low. */
export const inter = localFont({ src: "../app/fonts/inter-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900", display: "swap", fallback: ["system-ui", "Arial"] });
/** V5: no longer used by any page (public pages use DM Sans); kept as a token fallback but not preloaded. */
export const jakarta = localFont({ src: "../app/fonts/plus-jakarta-sans-latin-wght-normal.woff2", variable: "--font-jakarta", weight: "200 800", display: "swap", preload: false, fallback: ["system-ui", "Arial"] });
/**
 * DM Sans: the one English typeface of the public pharmacy websites and the marketing site (V5). Weights 400, 500
 * and 600 are used. ₹ and other latin-ext symbols come from a small companion face declared in globals.css.
 */
export const dmSans = localFont({ src: "../app/fonts/dm-sans-latin-wght-normal.woff2", variable: "--font-dm", weight: "100 1000", display: "swap", fallback: ["system-ui", "Arial"], adjustFontFallback: "Arial" });
/** Serif for the Premium pharmacy theme only. Not preloaded: it is fetched only on pages that use it. */
export const fraunces = localFont({ src: "../app/fonts/fraunces-latin-wght-normal.woff2", variable: "--font-fraunces", weight: "100 900", display: "swap", preload: false, fallback: ["Georgia", "serif"] });
