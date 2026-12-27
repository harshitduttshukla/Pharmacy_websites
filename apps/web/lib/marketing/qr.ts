import "server-only";
import QRCode from "qrcode";
import { SITE_URL } from "@/lib/utils";
import { DEMO_RETAIL_SLUG } from "./config";

/** A real, scannable QR code (SVG markup) that opens the public demo pharmacy on this deployment. */
export async function demoQrSvg(color = "#102C25") {
  const url = `${SITE_URL}/p/${DEMO_RETAIL_SLUG}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: color, light: "#0000" } });
  return { svg, url, isLocal: /localhost|127\.0\.0\.1/.test(url) };
}
