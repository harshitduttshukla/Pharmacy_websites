import type { OpeningHours as OH } from "@pharmasetu/shared";
import type { Dict, Lang } from "@/lib/i18n";

const HI_DAYS: Record<string, string> = { Mon: "सोम", Tue: "मंगल", Wed: "बुध", Thu: "गुरु", Fri: "शुक्र", Sat: "शनि", Sun: "रवि" };

const fmt = (t: string | null) => {
  if (!t) return "";
  if (t === "23:59") return "24:00";
  const [h, m] = t.split(":").map(Number);
  const suffix = h! >= 12 ? "PM" : "AM";
  return `${((h! + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
};

export function OpeningHours({ hours, t, lang }: { hours: OH; t: Dict; lang: Lang }) {
  if (!hours.length) return null;
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
      {hours.map((h) => (
        <div key={h.day} className="contents">
          <dt className="font-medium text-slate-600">{lang === "hi" ? HI_DAYS[h.day] : h.day}</dt>
          <dd className="tabular-nums text-slate-800">{h.closed || !h.open ? t.closed : h.open === "00:00" && h.close === "23:59" ? "24 × 7" : `${fmt(h.open)} – ${fmt(h.close)}`}</dd>
        </div>
      ))}
    </dl>
  );
}
