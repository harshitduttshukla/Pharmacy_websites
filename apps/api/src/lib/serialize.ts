import type { Decimal } from "@prisma/client/runtime/client";

/** Decimal → fixed 2-dp string (or null). Money never round-trips through JS floats. */
export const money = (d: Decimal | null | undefined): string | null => (d === null || d === undefined ? null : d.toFixed(2));

export const iso = (d: Date | null | undefined): string | null => (d ? d.toISOString() : null);
export const isoDate = (d: Date | null | undefined): string | null => (d ? d.toISOString().slice(0, 10) : null);

export function paginate<T>(items: T[], total: number, page: number, pageSize: number) {
  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
