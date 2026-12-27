import "server-only";

const API = process.env.API_INTERNAL_URL ?? "http://localhost:4400";

export class NotFoundError extends Error {}

/** Server-side fetch to the API for public pages. Always fresh: public stock must reflect the latest publication. */
export async function serverGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { cache: "no-store", headers: { accept: "application/json" } });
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
