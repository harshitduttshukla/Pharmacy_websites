import type { PublicMedicine } from "@pharmasetu/shared";
import { Activity, Baby, Bandage, Droplets, Eye, HeartPulse, Pill, Ribbon, ShieldPlus, Smile, Sparkles, Stethoscope, Syringe, Thermometer, Wind, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Original packaging illustration generated from a product's own published fields (shape from dosage form,
 * colour from category). Used when the pharmacy has not uploaded a product photo. It never imitates a real
 * brand: the label shows the generic description that is already public.
 */
type Shape = "carton" | "bottle" | "tube" | "pump" | "device" | "jar" | "vial" | "spray" | "bar" | "sachet";

const PALETTE = [
  { band: "#7FB69B", deep: "#2F6B54" },
  { band: "#8DB7D6", deep: "#2D5F84" },
  { band: "#E8B48A", deep: "#9A5A28" },
  { band: "#B7A6D8", deep: "#5B4A8A" },
  { band: "#E7C66B", deep: "#8A6A12" },
  { band: "#E59A9A", deep: "#9A3B3B" },
  { band: "#86C5C0", deep: "#2B6E69" },
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function shapeFor(m: Pick<PublicMedicine, "dosageForm" | "kind">): Shape {
  const f = (m.dosageForm ?? "").toLowerCase();
  if (m.kind === "DEVICE" || f === "device") return "device";
  if (["syrup", "suspension", "solution", "liquid", "drops", "oil"].includes(f)) return "bottle";
  if (["cream", "gel", "ointment", "paste", "jelly"].includes(f)) return "tube";
  if (["lotion", "shampoo"].includes(f)) return "pump";
  if (["powder", "balm"].includes(f)) return "jar";
  if (f === "injection") return "vial";
  if (["spray", "inhaler"].includes(f)) return "spray";
  if (f === "soap") return "bar";
  if (f === "sachet") return "sachet";
  return "carton";
}

function shortName(name: string) {
  const words = name.replace(/\s+\d.*$/, "").split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > 13 && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
    if (lines.length === 2) break;
  }
  if (cur && lines.length < 2) lines.push(cur);
  return lines.slice(0, 2);
}

export function PackShot({ m, className, tone = "light" }: { m: Pick<PublicMedicine, "brandName" | "strength" | "dosageForm" | "kind" | "category" | "slug">; className?: string; tone?: "light" | "warm" | "tint" | "none" }) {
  const shape = shapeFor(m);
  const pal = PALETTE[hash(m.category ?? m.slug) % PALETTE.length]!;
  const lines = shortName(m.brandName);
  const strength = m.strength && m.strength.length <= 14 ? m.strength : null;
  const bg = tone === "warm" ? "#F3EEE6" : tone === "tint" ? "color-mix(in srgb, var(--brand) 7%, white)" : tone === "none" ? "transparent" : "#F2F5F4";
  const label = (x: number, y: number, w: number, size = 11, fill = "#1F2D2A") => (
    <g>
      {lines.map((l, i) => (
        <text key={i} x={x + w / 2} y={y + i * (size + 3)} textAnchor="middle" fontSize={size} fontWeight={700} fill={fill} fontFamily="Inter, system-ui, sans-serif">{l}</text>
      ))}
      {strength && <text x={x + w / 2} y={y + lines.length * (size + 3) + 2} textAnchor="middle" fontSize={size - 2} fill="#5B6B66" fontFamily="Inter, system-ui, sans-serif">{strength}</text>}
    </g>
  );

  let art: React.ReactNode;
  switch (shape) {
    case "bottle":
      art = (
        <g>
          <rect x="78" y="34" width="44" height="18" rx="4" fill="#FAFAF7" stroke="#D8DDDA" />
          <path d="M72 58c0-4 3-6 6-6h44c3 0 6 2 6 6v4c10 6 14 14 14 24v82c0 6-4 10-10 10H68c-6 0-10-4-10-10V86c0-10 4-18 14-24z" fill="#8A4B1D" />
          <path d="M66 74c6-6 12-8 18-9" stroke="#C98A55" strokeWidth="4" strokeLinecap="round" opacity=".6" fill="none" />
          <rect x="64" y="96" width="72" height="62" rx="4" fill="#FBFAF6" />
          <rect x="64" y="96" width="72" height="9" fill={pal.band} />
          {label(64, 122, 72, 10)}
        </g>
      );
      break;
    case "tube":
      art = (
        <g transform="rotate(-8 100 100)">
          <rect x="88" y="30" width="24" height="16" rx="3" fill="#E9ECEA" stroke="#D3D9D6" />
          <path d="M70 46h60l-6 120H76z" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="70" y="160" width="60" height="12" rx="2" fill="#E3E7E4" />
          <path d="M71 62h58l-1 18H72z" fill={pal.band} />
          {label(74, 100, 52, 10)}
        </g>
      );
      break;
    case "pump":
      art = (
        <g>
          <rect x="94" y="18" width="12" height="22" fill="#E2E6E3" />
          <rect x="94" y="18" width="34" height="8" rx="3" fill="#E2E6E3" />
          <rect x="86" y="38" width="28" height="14" rx="3" fill="#D5DBD8" />
          <rect x="66" y="52" width="68" height="128" rx="14" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="66" y="78" width="68" height="10" fill={pal.band} />
          {label(66, 112, 68, 10)}
        </g>
      );
      break;
    case "jar":
      art = (
        <g>
          <rect x="58" y="62" width="84" height="20" rx="5" fill={pal.deep} />
          <rect x="54" y="80" width="92" height="90" rx="12" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="54" y="94" width="92" height="8" fill={pal.band} />
          {label(54, 124, 92, 11)}
        </g>
      );
      break;
    case "vial":
      art = (
        <g>
          <rect x="82" y="40" width="36" height="16" rx="3" fill={pal.deep} />
          <rect x="86" y="56" width="28" height="10" fill="#C9D2CF" />
          <rect x="74" y="66" width="52" height="104" rx="10" fill="#EEF5F4" stroke="#CBD7D4" />
          <rect x="74" y="98" width="52" height="46" fill="#FBFAF6" />
          <rect x="74" y="98" width="52" height="6" fill={pal.band} />
          <text x="100" y="124" textAnchor="middle" fontSize="9" fontWeight={700} fill="#1F2D2A" fontFamily="Inter, system-ui, sans-serif">{lines[0]}</text>
          {strength && <text x="100" y="136" textAnchor="middle" fontSize="8" fill="#5B6B66" fontFamily="Inter, system-ui, sans-serif">{strength}</text>}
        </g>
      );
      break;
    case "spray":
      art = (
        <g>
          <rect x="88" y="26" width="24" height="18" rx="4" fill={pal.deep} />
          <rect x="94" y="44" width="12" height="10" fill="#CDD5D2" />
          <rect x="72" y="54" width="56" height="120" rx="16" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="72" y="80" width="56" height="9" fill={pal.band} />
          {label(72, 112, 56, 10)}
        </g>
      );
      break;
    case "bar":
      art = (
        <g>
          <rect x="40" y="88" width="120" height="58" rx="18" fill={pal.band} opacity=".85" />
          <rect x="52" y="98" width="96" height="38" rx="12" fill="#FFFFFF" opacity=".55" />
          {label(52, 116, 96, 10)}
        </g>
      );
      break;
    case "sachet":
      art = (
        <g>
          <path d="M58 40h84l-4 6 4 6-4 6 4 6v100l4 6-4 6H58l4-6-4-6V64l4-6-4-6 4-6z" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="62" y="70" width="76" height="12" fill={pal.band} />
          {label(62, 110, 76, 10)}
        </g>
      );
      break;
    case "device":
      art = (
        <g>
          <path d="M44 66l20-14h96l-20 14z" fill="#E8ECEA" />
          <path d="M140 66l20-14v100l-20 14z" fill="#D6DCD9" />
          <rect x="44" y="66" width="96" height="100" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="56" y="78" width="72" height="40" rx="8" fill="#EEF2F0" />
          <rect x="66" y="86" width="52" height="18" rx="3" fill={pal.deep} opacity=".85" />
          <circle cx="92" cy="111" r="3" fill="#B9C3BF" />
          <rect x="44" y="124" width="96" height="6" fill={pal.band} />
          {label(44, 146, 96, 9)}
        </g>
      );
      break;
    default:
      art = (
        <g>
          <path d="M42 62l22-16h102l-22 16z" fill="#EEF1EF" />
          <path d="M144 62l22-16v106l-22 16z" fill="#D9DFDC" />
          <rect x="42" y="62" width="102" height="106" fill="#FBFAF6" stroke="#DCE1DE" />
          <rect x="42" y="72" width="102" height="10" fill={pal.band} />
          <rect x="42" y="150" width="102" height="6" fill={pal.deep} opacity=".8" />
          {label(42, 108, 102, 11)}
        </g>
      );
  }

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={m.brandName} className={cn("block h-full w-full", className)} style={{ background: bg }}>
      <ellipse cx="100" cy="182" rx="62" ry="7" fill="#1F2D2A" opacity=".07" />
      {art}
    </svg>
  );
}

/** Uploaded product photo when present, otherwise the illustration. */
export function ProductImage({ m, className, tone }: { m: PublicMedicine; className?: string; tone?: "light" | "warm" | "tint" | "none" }) {
  if (m.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={m.imageUrl} alt={m.brandName} loading="lazy" className={cn("block h-full w-full object-contain", className)} />;
  }
  return <PackShot m={m} className={className} tone={tone} />;
}

/** Generic, unbranded category photographs shipped with the platform. */
export function categoryPhoto(slugOrName: string) {
  const s = slugOrName.toLowerCase();
  if (/device|diabetes|monitor/.test(s)) return "/images/pharmasetu/category-devices.webp";
  if (/first|aid|wound|bandage|consumable/.test(s)) return "/images/pharmasetu/category-first-aid.webp";
  if (/cold|cough|allergy|digest|syrup|fluid|respir/.test(s)) return "/images/pharmasetu/category-syrups.webp";
  if (/personal|skin|baby|oral|women|eye|ear|hair/.test(s)) return "/images/pharmasetu/category-personal-care.webp";
  return "/images/pharmasetu/category-tablets.webp";
}

/**
 * Category tiles with photos, ordered so each generic photo appears as rarely as possible. Repeats are mirrored
 * and re-framed so a row never shows two identical images.
 */
export function categoryTiles<T extends { slug: string; count: number }>(cats: T[], max: number) {
  const seen = new Map<string, number>();
  const frames = ["object-center", "object-left", "object-right"];
  return cats
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, max)
    .map((c) => {
      const photo = categoryPhoto(c.slug);
      const n = seen.get(photo) ?? 0;
      seen.set(photo, n + 1);
      return { ...c, photo, imgClass: `${frames[n % 3]} ${n % 2 === 1 ? "-scale-x-100" : ""}` };
    });
}

const ICONS: [RegExp, LucideIcon][] = [
  [/baby/, Baby],
  [/heart|blood|bp/, HeartPulse],
  [/diabet|sugar/, Activity],
  [/device|monitor/, Stethoscope],
  [/first|aid|wound|bandage|consumable/, Bandage],
  [/inject|syringe/, Syringe],
  [/fluid|iv/, Droplets],
  [/eye|ear/, Eye],
  [/oral|dental|teeth/, Smile],
  [/respir|asthma|cold|cough|allergy/, Wind],
  [/fever|pain/, Thermometer],
  [/skin|personal|hair|beauty/, Sparkles],
  [/women/, Ribbon],
  [/vitamin|supplement|immun/, ShieldPlus],
];

/** A plain line icon for a medicine category (used by the Modern Medical design). */
export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const s = slug.toLowerCase();
  const Icon = ICONS.find(([re]) => re.test(s))?.[1] ?? Pill;
  return <Icon className={className} aria-hidden />;
}
