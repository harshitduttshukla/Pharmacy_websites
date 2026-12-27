import type { Availability } from "./constants.js";

export function slugify(input: string, max = 80): string {
  return (
    input
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, max)
      .replace(/-+$/g, "") || "item"
  );
}

export function computeAvailability(stockQuantity: number, lowStockThreshold: number): Availability {
  if (stockQuantity <= 0) return "OUT_OF_STOCK";
  if (stockQuantity <= lowStockThreshold) return "LOW_STOCK";
  return "IN_STOCK";
}

/** Builds the public URL of a pharmacy website from the configured base URL (never trust request Host). */
export function pharmacyPublicUrl(baseUrl: string, slug: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  return `${base}/p/${encodeURIComponent(slug)}`;
}
