import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { getLang } from "@/lib/i18n-server";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "PharmaSetu — Pharmacy websites & stock disclosure for Uttar Pradesh", template: "%s | PharmaSetu" },
  description:
    "PharmaSetu helps retail medical stores and hospital pharmacies publish licence details, pharmacist information and weekly medicine stock on a professional website with a counter QR code.",
  applicationName: "PharmaSetu",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#075E45",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang === "hi" ? "hi" : "en-IN"} suppressHydrationWarning>
      <body className="min-h-dvh">
        {children}
        <Toaster richColors position="top-right" closeButton />
      </body>
    </html>
  );
}
