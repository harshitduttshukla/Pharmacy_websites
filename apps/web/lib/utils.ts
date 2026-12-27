import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** Only allow plain #RRGGBB colours into inline styles. */
export function safeColor(v: string | null | undefined, fallback: string) {
  return v && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
}

/** Only allow https links (and tel/mailto/wa.me built by us) in rendered hrefs. */
export function safeHttpsUrl(v: string | null | undefined) {
  return v && /^https:\/\/[^\s<>"']+$/i.test(v) ? v : null;
}

export function telHref(phone: string | null | undefined) {
  return phone ? `tel:${phone.replace(/[^+0-9]/g, "")}` : undefined;
}

export function whatsappHref(phone: string | null | undefined) {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
}
