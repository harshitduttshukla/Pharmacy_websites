"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">This page could not be loaded right now. Please try again in a moment.</p>
      <p className="text-sm text-muted-foreground" lang="hi">यह पेज अभी लोड नहीं हो सका। कृपया थोड़ी देर बाद फिर से प्रयास करें।</p>
      <div className="flex gap-3">
        <button type="button" onClick={() => retry()} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">
          Try again
        </button>
        <Link href="/" className="inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium hover:bg-muted">
          Home
        </Link>
      </div>
    </main>
  );
}
