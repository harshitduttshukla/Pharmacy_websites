"use client";

/**
 * Browser API client. All calls are same-origin (/api is rewritten to the API server), cookies are HttpOnly,
 * and every state-changing request carries the double-submit CSRF header. Expired access tokens are refreshed
 * transparently once per burst of requests.
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string = "ERROR",
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

function csrfToken() {
  const m = document.cookie.match(/(?:^|;\s*)ps_csrf=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}

let refreshing: Promise<boolean> | null = null;
async function refreshSession(): Promise<boolean> {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST", headers: { "x-csrf-token": csrfToken() }, credentials: "same-origin" })
    .then(async (r) => {
      if (r.ok) return true;
      const body = await r.json().catch(() => null);
      return body?.error?.code === "REFRESH_RACE";
    })
    .catch(() => false)
    .finally(() => setTimeout(() => (refreshing = null), 50));
  return refreshing;
}

export interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  form?: FormData;
  signal?: AbortSignal;
}

async function doFetch(path: string, opts: ApiOptions) {
  const method = opts.method ?? (opts.body || opts.form ? "POST" : "GET");
  const headers: Record<string, string> = {};
  if (method !== "GET") headers["x-csrf-token"] = csrfToken();
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  return fetch(path, { method, headers, body, credentials: "same-origin", signal: opts.signal });
}

export async function apiRaw(path: string, opts: ApiOptions = {}): Promise<Response> {
  let res = await doFetch(path, opts);
  if (res.status === 401 && !path.startsWith("/api/auth/login") && !path.startsWith("/api/auth/refresh")) {
    if (await refreshSession()) res = await doFetch(path, opts);
    if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/api/auth/me")) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?next=${next}&expired=1`;
    }
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.error?.message ?? `Request failed (${res.status})`, data?.error?.code, data?.error?.details?.fieldErrors ?? {});
  }
  return res;
}

export async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<T> {
  const res = await apiRaw(path, opts);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** Downloads an authenticated file (xlsx/pdf/png/svg) via the client so token refresh still applies. */
export async function download(path: string, fallbackName: string) {
  const res = await apiRaw(path);
  const blob = await res.blob();
  const cd = res.headers.get("content-disposition") ?? "";
  const name = cd.match(/filename="?([^"]+)"?/)?.[1] ?? fallbackName;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}
