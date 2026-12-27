/** Original, code-generated SVG illustrations for demo tenants (no third-party artwork). */

export function logoSvg(initials: string, primary: string, secondary: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
  <rect width="120" height="120" rx="28" fill="${primary}"/>
  <rect x="50" y="22" width="20" height="56" rx="4" fill="#ffffff" opacity="0.95"/>
  <rect x="32" y="40" width="56" height="20" rx="4" fill="#ffffff" opacity="0.95"/>
  <text x="60" y="104" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="${secondary === primary ? "#fff" : "#ffffff"}">${initials}</text>
</svg>`;
}

export function coverSvg(primary: string, secondary: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" width="1200" height="500" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${secondary}"/><stop offset="1" stop-color="${primary}"/></linearGradient>
  </defs>
  <rect width="1200" height="500" fill="url(#g)"/>
  <g opacity="0.12" fill="#ffffff">
    <circle cx="1040" cy="90" r="160"/><circle cx="160" cy="470" r="120"/>
  </g>
  <!-- shop front -->
  <g transform="translate(700 150)">
    <rect x="0" y="40" width="380" height="250" rx="10" fill="#ffffff" opacity="0.95"/>
    <rect x="0" y="0" width="380" height="60" rx="10" fill="${secondary}"/>
    <rect x="20" y="20" width="22" height="22" rx="3" fill="#fff"/><rect x="27" y="13" width="8" height="36" rx="2" fill="${primary}"/><rect x="13" y="27" width="36" height="8" rx="2" fill="${primary}"/>
    <rect x="60" y="22" width="200" height="16" rx="8" fill="#ffffff" opacity="0.8"/>
    <rect x="30" y="90" width="140" height="170" rx="6" fill="#E6F4F1"/>
    <rect x="200" y="90" width="150" height="80" rx="6" fill="#E6F4F1"/>
    <g fill="${primary}"><rect x="45" y="110" width="30" height="40" rx="5"/><rect x="85" y="115" width="24" height="35" rx="5" opacity="0.7"/><rect x="120" y="105" width="34" height="45" rx="6" opacity="0.5"/>
    <rect x="45" y="180" width="110" height="10" rx="5" opacity="0.4"/><rect x="45" y="200" width="80" height="10" rx="5" opacity="0.3"/></g>
    <rect x="220" y="110" width="110" height="10" rx="5" fill="${secondary}" opacity="0.35"/><rect x="220" y="132" width="80" height="10" rx="5" fill="${secondary}" opacity="0.25"/>
    <rect x="215" y="190" width="120" height="70" rx="6" fill="${primary}" opacity="0.15"/>
  </g>
</svg>`;
}

/** Friendly illustrated avatar (not a real person). */
export function avatarSvg(skin: string, hair: string, coat: string, accent: string, variant: "a" | "b") {
  const hairPath =
    variant === "a"
      ? `<path d="M58 78c0-26 16-40 42-40s42 14 42 40c0 4-1 8-2 10-4-14-14-24-40-24s-36 10-40 24c-1-2-2-6-2-10z" fill="${hair}"/>`
      : `<path d="M56 92c-4-34 14-56 44-56s48 22 44 56c-2-8-6-16-10-20 2 26-8 52-34 52s-36-26-34-52c-4 4-8 12-10 20z" fill="${hair}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">
  <rect width="200" height="200" rx="100" fill="#E6F4F1"/>
  <path d="M30 200c6-40 34-60 70-60s64 20 70 60z" fill="${coat}"/>
  <path d="M86 140l14 26 14-26z" fill="#ffffff"/>
  <rect x="88" y="118" width="24" height="26" rx="10" fill="${skin}"/>
  <ellipse cx="100" cy="90" rx="36" ry="40" fill="${skin}"/>
  ${hairPath}
  <circle cx="87" cy="92" r="4" fill="#1f2937"/><circle cx="113" cy="92" r="4" fill="#1f2937"/>
  <path d="M90 110c6 6 14 6 20 0" stroke="#7c2d12" stroke-width="3" fill="none" stroke-linecap="round"/>
  <rect x="128" y="160" width="22" height="22" rx="4" fill="#ffffff"/><rect x="136" y="164" width="6" height="14" rx="1.5" fill="${accent}"/><rect x="132" y="168" width="14" height="6" rx="1.5" fill="${accent}"/>
  <path d="M62 170c10 10 20 14 24 14" stroke="#64748b" stroke-width="3" fill="none"/><circle cx="62" cy="168" r="6" fill="#64748b"/>
</svg>`;
}

/**
 * Aarogya Medical Store (fictional) — original mark: a marigold sun rising over three ghat steps, with a leaf.
 * Deliberately avoids crosses and any red-cross-like symbol.
 */
export function aarogyaLogoSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
  <rect width="120" height="120" rx="30" fill="#0E5A52"/>
  <circle cx="60" cy="66" r="27" fill="#E8A33D"/>
  <rect x="20" y="66" width="80" height="40" fill="#0E5A52"/>
  <path d="M24 70h72v9H24z" fill="#F4E9D8"/>
  <path d="M32 82h56v9H32z" fill="#F4E9D8" opacity=".85"/>
  <path d="M40 94h40v9H40z" fill="#F4E9D8" opacity=".7"/>
  <path d="M61 22c10 4 15 13 12 24-9-2-15-9-15-17 0-3 1-5 3-7z" fill="#9BD3B5"/>
  <path d="M61 25c3 8 4 14 4 20" stroke="#0E5A52" stroke-width="2" fill="none" stroke-linecap="round"/>
</svg>`;
}
