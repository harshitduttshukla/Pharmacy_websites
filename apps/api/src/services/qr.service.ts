import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { DEMO_DATA_NOTICE } from "@pharmasetu/shared";
import { keyFromPublicUrl, storage } from "../lib/storage.js";
import { publicUrlFor } from "./tenant-context.js";

const QR_OPTS = { errorCorrectionLevel: "M" as const, margin: 2, color: { dark: "#123047", light: "#FFFFFF" } };

export const qrTargetUrl = (slug: string) => publicUrlFor(slug);

export async function qrPng(slug: string, size = 1024) {
  return QRCode.toBuffer(qrTargetUrl(slug), { ...QR_OPTS, type: "png", width: size });
}

export async function qrSvg(slug: string) {
  return QRCode.toString(qrTargetUrl(slug), { ...QR_OPTS, type: "svg" });
}

function findFont(file: string): string | null {
  try {
    const req = createRequire(import.meta.url);
    const pkg = req.resolve("@fontsource/noto-sans-devanagari/package.json");
    const p = join(dirname(pkg), "files", file);
    if (existsSync(p)) return p;
  } catch {
    /* fall through */
  }
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    const p = join(dir, "node_modules/@fontsource/noto-sans-devanagari/files", file);
    if (existsSync(p)) return p;
    dir = resolve(dir, "..");
  }
  return null;
}

export interface PosterInput {
  slug: string;
  name: string;
  phone: string | null;
  address: string | null;
  logoUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  isDemo: boolean;
}

/** A4 printable counter poster with QR, URL and bilingual (English + Hindi) instructions. */
export async function posterPdf(input: PosterInput): Promise<Buffer> {
  const url = qrTargetUrl(input.slug);
  const qr = await QRCode.toBuffer(url, { ...QR_OPTS, type: "png", width: 900, margin: 1 });
  const doc = new PDFDocument({ size: "A4", margin: 0, info: { Title: `${input.name} — Scan for pharmacy information`, Author: "PharmaSetu" } });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((res) => doc.on("end", () => res(Buffer.concat(chunks))));

  const W = doc.page.width; // 595.28
  const H = doc.page.height; // 841.89
  const hindiFont = findFont("noto-sans-devanagari-devanagari-400-normal.woff");
  const hindiBold = findFont("noto-sans-devanagari-devanagari-700-normal.woff");
  if (hindiFont) doc.registerFont("Hindi", readFileSync(hindiFont));
  if (hindiBold) doc.registerFont("HindiBold", readFileSync(hindiBold));

  // Header band
  doc.rect(0, 0, W, 150).fill(input.primaryColor);
  let logoDrawn = false;
  const logoKey = keyFromPublicUrl(input.logoUrl);
  if (logoKey && /\.(png|jpe?g)$/i.test(logoKey)) {
    try {
      const buf = await storage.get(logoKey);
      doc.save().circle(85, 75, 42).fill("#FFFFFF").restore();
      doc.image(buf, 53, 43, { fit: [64, 64], align: "center", valign: "center" });
      logoDrawn = true;
    } catch {
      /* logo unavailable: fall back to initials */
    }
  }
  if (!logoDrawn) {
    const initials = input.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
    doc.circle(85, 75, 42).fill("#FFFFFF");
    doc.fillColor(input.primaryColor).font("Helvetica-Bold").fontSize(30).text(initials, 43, 60, { width: 84, align: "center" });
  }
  doc.fillColor("#FFFFFF").font("Helvetica-Bold").fontSize(26).text(input.name, 145, 48, { width: W - 175 });
  doc.font("Helvetica").fontSize(12).fillColor("#E6F4F1").text("Pharmacy information & latest medicine stock", 145, doc.y + 6, { width: W - 175 });

  // QR
  const qrSize = 260;
  const qrX = (W - qrSize) / 2;
  const qrY = 190;
  doc.roundedRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 16).lineWidth(3).stroke(input.primaryColor);
  doc.image(qr, qrX, qrY, { width: qrSize, height: qrSize });

  // Instructions
  let y = qrY + qrSize + 38;
  doc.fillColor(input.secondaryColor).font("Helvetica-Bold").fontSize(20).text("Scan to view pharmacy licence, pharmacist information and latest medicine stock.", 50, y, { width: W - 100, align: "center" });
  y = doc.y + 14;
  if (hindiFont) {
    doc.font(hindiBold ? "HindiBold" : "Hindi").fontSize(18).fillColor(input.secondaryColor).text("फार्मेसी की जानकारी और दवाओं का नवीनतम स्टॉक देखने के लिए स्कैन करें।", 50, y, { width: W - 100, align: "center" });
    y = doc.y + 18;
  }
  doc.font("Helvetica-Bold").fontSize(15).fillColor(input.primaryColor).text(url, 40, y, { width: W - 80, align: "center", link: url, underline: false });
  y = doc.y + 16;

  // Contact block
  doc.moveTo(80, y).lineTo(W - 80, y).lineWidth(1).stroke("#D5E3E0");
  y += 16;
  doc.font("Helvetica").fontSize(12).fillColor("#334155");
  if (input.phone) {
    doc.text(`Contact: ${input.phone}`, 50, y, { width: W - 100, align: "center" });
    y = doc.y + 4;
  }
  if (input.address) doc.text(input.address, 70, y, { width: W - 140, align: "center" });

  // Footer
  if (input.isDemo) {
    doc.rect(0, H - 92, W, 40).fill("#FFF7E6");
    doc.font("Helvetica-Bold").fontSize(9.5).fillColor("#8A5A00").text(DEMO_DATA_NOTICE.en, 30, H - 82, { width: W - 60, align: "center" });
  }
  doc.rect(0, H - 52, W, 52).fill(input.secondaryColor);
  doc.font("Helvetica").fontSize(9).fillColor("#CBD5E1").text(
    "Availability is based on the latest published stock update — please confirm with the pharmacist. Website powered by PharmaSetu.",
    30,
    H - 36,
    { width: W - 60, align: "center" },
  );
  doc.end();
  return done;
}
