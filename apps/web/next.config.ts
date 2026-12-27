import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";

// Single root .env for the whole monorepo.
const rootEnv = resolve(__dirname, "../../.env");
if (existsSync(rootEnv)) {
  try {
    process.loadEnvFile(rootEnv);
  } catch {
    /* ignore */
  }
}

const API = process.env.API_INTERNAL_URL ?? "http://localhost:4400";

const baseHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];
const securityHeaders = [...baseHeaders, { key: "X-Frame-Options", value: "DENY" }];
// Public pharmacy pages may be framed by this same origin only (the dashboard's design preview).
const pharmacyHeaders = [...baseHeaders, { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Content-Security-Policy", value: "frame-ancestors 'self'" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Keep the dev-tools badge out of screenshots and visual reviews.
  devIndicators: false,
  // Do not write AGENTS.md / CLAUDE.md files into the project during `next dev`.
  agentRules: false,
  // inlineCss: the Tailwind bundle is small (~17 KB gzip); inlining removes a render-blocking request (measured with Lighthouse).
  experimental: { agentUpgrade: false, inlineCss: true },
  reactStrictMode: true,
  transpilePackages: ["@pharmasetu/shared"],
  turbopack: { root: resolve(__dirname, "../..") },
  outputFileTracingRoot: resolve(__dirname, "../.."),
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? process.env.PUBLIC_BASE_URL ?? "http://localhost:3000",
    // Production builds hide demo shortcuts unless explicitly enabled (e.g. a hosted client demo).
    NEXT_PUBLIC_SHOW_DEMO_LOGINS: process.env.NEXT_PUBLIC_SHOW_DEMO_LOGINS ?? String(process.env.NODE_ENV !== "production"),
    NEXT_PUBLIC_SHOW_ADMIN_DEMO_LOGIN: process.env.ADMIN_DEMO_LOGIN_ENABLED ?? String(process.env.NODE_ENV !== "production"),
  },
  // The browser only ever talks to this origin; the API sits behind the rewrite (same-origin cookies, no CORS).
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${API}/api/:path*` },
      { source: "/uploads/public/:path*", destination: `${API}/uploads/public/:path*` },
    ];
  },
  async headers() {
    return [
      { source: "/((?!p/|preview-frame).*)", headers: securityHeaders },
      { source: "/p/:path*", headers: pharmacyHeaders },
      { source: "/preview-frame", headers: [...pharmacyHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Font files carry a version in their name (…-v1.woff2): rename them when they change.
      { source: "/fonts/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/(dashboard|admin|login)(.*)", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
