import { NextResponse, type NextRequest } from "next/server";

const ROOT_DOMAIN = (process.env.ROOT_DOMAIN ?? "").toLowerCase();
const DOMAIN_MAPPING = process.env.ENABLE_DOMAIN_MAPPING === "true" && ROOT_DOMAIN.length > 0;
const API = process.env.API_INTERNAL_URL ?? "http://localhost:4400";
const RESERVED_SUBDOMAINS = new Set(["www", "app", "api", "admin", "demo"]);

/**
 * 1. Optimistic auth gate for private areas (the API enforces real authorisation on every request).
 * 2. Future-ready host mapping: <slug>.ROOT_DOMAIN and verified custom domains → /p/<slug>/…
 *    Disabled unless ENABLE_DOMAIN_MAPPING=true, so local demos need no wildcard DNS.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
    const hasSession = req.cookies.has("ps_access") || req.cookies.has("ps_session");
    if (!hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (DOMAIN_MAPPING) {
    const host = (req.headers.get("host") ?? "").toLowerCase().replace(/:\d+$/, "");
    if (host && host !== ROOT_DOMAIN && !pathname.startsWith("/p/")) {
      let slug: string | null = null;
      if (host.endsWith(`.${ROOT_DOMAIN}`)) {
        const sub = host.slice(0, -(ROOT_DOMAIN.length + 1));
        if (!sub.includes(".") && !RESERVED_SUBDOMAINS.has(sub)) slug = sub;
      } else {
        try {
          const r = await fetch(`${API}/api/public/resolve-host?host=${encodeURIComponent(host)}`, { cache: "no-store" });
          if (r.ok) slug = ((await r.json()) as { slug: string }).slug;
        } catch {
          slug = null;
        }
      }
      if (slug && /^[a-z0-9-]+$/.test(slug)) {
        const url = req.nextUrl.clone();
        url.pathname = `/p/${slug}${pathname === "/" ? "" : pathname}`;
        return NextResponse.rewrite(url);
      }
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|uploads|favicon.ico|robots.txt|sitemap.xml|icon.svg).*)"],
};
