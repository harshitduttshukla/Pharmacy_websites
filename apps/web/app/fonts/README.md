Latin subsets of Inter and Plus Jakarta Sans (variable, woff2), copied from the @fontsource-variable packages.
Both fonts are licensed under the SIL Open Font License 1.1. They are loaded with next/font/local (preloaded,
with a metric-matched fallback); other subsets (e.g. latin-ext for ₹) still come from the @fontsource packages imported in
globals.css and load only when those characters appear.

Noto Sans Devanagari (OFL 1.1, Devanagari subset, weights 400 and 700) lives in public/fonts at fixed,
versioned URLs. app/layout.tsx preloads it only when the page language is Hindi; English pages use the
system font for the few Devanagari labels (`.font-deva-sys`) and never download it.

DM Sans (OFL 1.1, see DM-SANS-OFL.txt), variable weight, latin subset, copied from @fontsource-variable/dm-sans 6.0.0.
It is the single English typeface of the public pharmacy websites and the marketing site. Its latin-ext subset
(used for ₹) is served from public/fonts/dm-sans-latin-ext-wght-v1.woff2 and declared in globals.css.
