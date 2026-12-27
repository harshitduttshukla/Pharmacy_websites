import { DEFAULT_DUE_SOON_DAYS, DEFAULT_PUBLISH_CYCLE_DAYS, DISPLAY_TIMEZONE } from "./constants.js";

export type FreshnessState = "NEVER" | "CURRENT" | "DUE_SOON" | "OVERDUE";

export interface Freshness {
  state: FreshnessState;
  lastPublishedAt: string | null;
  nextDueAt: string | null;
  /** Whole days elapsed since the last publication (floor). */
  daysSince: number | null;
  /** Milliseconds until due (negative when overdue). */
  msUntilDue: number | null;
}

const DAY = 24 * 60 * 60 * 1000;

/**
 * Weekly stock freshness. Purely a function of the *confirmed* publication timestamp: nothing else
 * (edits, imports, logins) can make a stock list look fresher.
 *
 * CURRENT  – published within (cycle − dueSoon) days
 * DUE_SOON – inside the last `dueSoonDays` of the cycle
 * OVERDUE  – cycle elapsed without a new publication
 */
export function computeFreshness(
  lastPublishedAt: Date | string | null | undefined,
  now: Date = new Date(),
  cycleDays: number = DEFAULT_PUBLISH_CYCLE_DAYS,
  dueSoonDays: number = DEFAULT_DUE_SOON_DAYS,
): Freshness {
  if (!lastPublishedAt) {
    return { state: "NEVER", lastPublishedAt: null, nextDueAt: null, daysSince: null, msUntilDue: null };
  }
  const last = new Date(lastPublishedAt);
  const nextDue = new Date(last.getTime() + cycleDays * DAY);
  const msUntilDue = nextDue.getTime() - now.getTime();
  const daysSince = Math.max(0, Math.floor((now.getTime() - last.getTime()) / DAY));
  let state: FreshnessState;
  if (msUntilDue < 0) state = "OVERDUE";
  else if (msUntilDue <= dueSoonDays * DAY) state = "DUE_SOON";
  else state = "CURRENT";
  return {
    state,
    lastPublishedAt: last.toISOString(),
    nextDueAt: nextDue.toISOString(),
    daysSince,
    msUntilDue,
  };
}

export const FRESHNESS_LABELS: Record<FreshnessState, { en: string; hi: string }> = {
  NEVER: { en: "No stock published yet", hi: "अभी तक कोई स्टॉक प्रकाशित नहीं" },
  CURRENT: { en: "Updated within seven days", hi: "पिछले सात दिनों में अपडेट किया गया" },
  DUE_SOON: { en: "Weekly update due soon", hi: "साप्ताहिक अपडेट जल्द देय" },
  OVERDUE: { en: "Weekly update overdue", hi: "साप्ताहिक अपडेट लंबित" },
};

// ── Date helpers (UTC in DB, Asia/Kolkata on screen) ────────────────────────
export function formatIST(
  value: Date | string | null | undefined,
  style: "date" | "datetime" | "time" = "datetime",
  locale: "en" | "hi" = "en",
): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const opts: Intl.DateTimeFormatOptions =
    style === "date"
      ? { day: "2-digit", month: "short", year: "numeric" }
      : style === "time"
        ? { hour: "2-digit", minute: "2-digit", hour12: true }
        : { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true };
  const s = new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", { ...opts, timeZone: DISPLAY_TIMEZONE }).format(d);
  return style === "date" ? s : `${s} IST`;
}

/** Formats a decimal money string/number as Indian Rupees. */
export function formatINR(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(n);
}
