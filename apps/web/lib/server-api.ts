import "server-only";
import { headers } from "next/headers";

const API = process.env.API_INTERNAL_URL ?? "http://localhost:4400";

export class NotFoundError extends Error {}

/**
 * The visitor's address, so the API rate-limits each visitor separately instead of counting every page this
 * server renders against the web server's own address. Only the right-most X-Forwarded-For entry is passed
 * on: it is the one added by the nearest proxy, so values a visitor typed into the header are ignored.
 * The API trusts it only from a trusted proxy hop (TRUST_PROXY, loopback by default).
 */
async function visitorHeaders(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const ip = (h.get("x-forwarded-for")?.split(",").at(-1) ?? h.get("x-real-ip") ?? "").trim();
    return /^[0-9a-fA-F.:]{3,45}$/.test(ip) ? { "x-forwarded-for": ip } : {};
  } catch {
    return {}; // outside a request (e.g. build time)
  }
}

/** Server-side fetch to the API for public pages. Always fresh: public stock must reflect the latest publication. */
export async function serverGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { cache: "no-store", headers: { accept: "application/json", ...(await visitorHeaders()) } });
  if (res.status === 404) throw new NotFoundError(path);
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

export async function serverGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await serverGet<T>(path);
  } catch (e) {
    if (e instanceof NotFoundError) return null;
    throw e;
  }
}

/** For marketing pages only: any API failure renders a fallback instead of an error page. */
export async function serverGetOptional<T>(path: string): Promise<T | null> {
  try {
    return await serverGet<T>(path);
  } catch (e) {
    if (!(e instanceof NotFoundError)) console.error(`[web] optional API call failed: ${path}`, e instanceof Error ? e.message : e);
    return null;
  }
}
