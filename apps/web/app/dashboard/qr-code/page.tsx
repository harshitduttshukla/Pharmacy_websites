"use client";

import { formatIST } from "@pharmasetu/shared";
import { Copy, Download, ExternalLink, FileText, ImageDown, Printer } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, Skeleton } from "@/components/ui";
import { download, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

export default function QrCodePage() {
  const { t } = useSession();
  const { data, reload } = useFetch<{ url: string; qrGeneratedAt: string | null; svg: string }>(t("/qr"));
  const [busy, setBusy] = useState<string | null>(null);

  const get = async (key: string, path: string, name: string) => {
    setBusy(key);
    try {
      await download(t(path), name);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="QR code & counter poster" description="Display this QR code at your counter so customers can check your published stock list." />
      {!data ? <Skeleton className="h-80" /> : (
        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
          <Card className="flex flex-col items-center gap-3 p-6">
            {/* The SVG is generated server-side by the QR library from the configured public URL. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(data.svg)}`} alt={`QR code linking to ${data.url}`} className="size-56 rounded-lg border bg-white p-2" data-testid="qr-image" />
            <p className="break-all text-center text-xs text-muted-foreground" data-testid="qr-url">{data.url}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(data.url).then(() => toast.success("Link copied"))}><Copy /> Copy link</Button>
              <a href={data.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs font-medium hover:bg-muted"><ExternalLink className="size-4" /> Open</a>
            </div>
          </Card>
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Downloads</CardTitle><CardDescription>The QR always points to your permanent PharmaSetu address, so reprinting is only needed if your address changes.</CardDescription></CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-3">
                <Button variant="outline" className="h-auto flex-col py-4" loading={busy === "png"} onClick={() => get("png", "/qr.png?size=1024", "qr.png")}><ImageDown className="!size-6" /> PNG image</Button>
                <Button variant="outline" className="h-auto flex-col py-4" loading={busy === "svg"} onClick={() => get("svg", "/qr.svg", "qr.svg")}><Download className="!size-6" /> SVG (print shops)</Button>
                <Button className="h-auto flex-col py-4" loading={busy === "pdf"} onClick={() => get("pdf", "/qr/poster.pdf", "poster.pdf")} data-testid="download-poster"><FileText className="!size-6" /> A4 poster (PDF)</Button>
              </CardContent>
            </Card>
            <Alert variant="info" icon={<Printer />} title="Printing tips">
              Print the A4 poster in colour and place it where customers can see it at the counter. The poster includes English and Hindi text, your pharmacy name, address and website link.
            </Alert>
            <p className="text-xs text-muted-foreground">{data.qrGeneratedAt ? `First downloaded ${formatIST(data.qrGeneratedAt)}.` : "Not downloaded yet."} Then confirm the counter display on the Disclosure Readiness page.</p>
          </div>
        </div>
      )}
    </div>
  );
}
