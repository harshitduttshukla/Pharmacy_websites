import Link from "next/link";
import { Logo } from "@/components/marketing/logo";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-mist px-4">
      <div className="max-w-md text-center">
        <Link href="/" className="inline-flex"><Logo /></Link>
        <h1 className="mt-8 text-2xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page doesn&apos;t exist, or the pharmacy website is not published right now. / यह पृष्ठ उपलब्ध नहीं है।
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Go to PharmaSetu</Link>
      </div>
    </div>
  );
}
