import localFont from "next/font/local";

/** Critical latin subsets, preloaded with size-adjusted fallbacks to keep LCP and CLS low. */
export const inter = localFont({ src: "../app/fonts/inter-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900", display: "swap", fallback: ["system-ui", "Arial"] });
export const jakarta = localFont({ src: "../app/fonts/plus-jakarta-sans-latin-wght-normal.woff2", variable: "--font-jakarta", weight: "200 800", display: "swap", fallback: ["system-ui", "Arial"] });
