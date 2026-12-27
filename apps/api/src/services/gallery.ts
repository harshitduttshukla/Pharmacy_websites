import type { GalleryImage } from "@pharmasetu/shared";
import type { Prisma } from "../lib/prisma.js";

/** Parses the stored gallery JSON defensively: only well-formed items with a site-relative or https URL survive. */
export function readGallery(raw: unknown): GalleryImage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((g): g is Record<string, unknown> => typeof g === "object" && g !== null)
    .map((g) => ({
      id: String(g.id ?? ""),
      url: String(g.url ?? ""),
      caption: typeof g.caption === "string" && g.caption ? g.caption : null,
      captionHi: typeof g.captionHi === "string" && g.captionHi ? g.captionHi : null,
    }))
    .filter((g) => g.id && (/^\/(uploads\/public|images)\//.test(g.url) || /^https:\/\//.test(g.url)));
}

/** Gallery items as a Prisma JSON value. */
export function galleryJson(items: GalleryImage[]): Prisma.InputJsonValue {
  return items.map((g) => ({ id: g.id, url: g.url, caption: g.caption, captionHi: g.captionHi }));
}
