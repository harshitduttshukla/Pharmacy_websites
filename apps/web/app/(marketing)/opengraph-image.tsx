import { ImageResponse } from "next/og";

export const alt = "PharmaSetu — Your pharmacy deserves its own website.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Shared preview image for marketing pages (original artwork: brand mark, headline, product facts). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#102C25", padding: 72, color: "white" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="64" height="64" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="#075E45" />
            <path d="M9.5 27c2.6-7.4 18.4-7.4 21 0" stroke="#C9F36B" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M15 22.4V27M25 22.4V27" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M7 28h26" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="20" cy="11.5" r="2.6" fill="#FFFFFF" />
          </svg>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>
            Pharma<span style={{ color: "#C9F36B" }}>Setu</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>Your pharmacy deserves</div>
          <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, color: "#C9F36B" }}>its own website.</div>
          <div style={{ marginTop: 28, fontSize: 30, color: "rgba(255,255,255,0.75)" }}>Pharmacy website · Weekly stock list · Counter QR code</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "rgba(255,255,255,0.6)" }}>
          <span>For medical stores and hospital pharmacies in Uttar Pradesh</span>
          <span>Hindi & English</span>
        </div>
      </div>
    ),
    size,
  );
}
