"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANG_COOKIE, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LangSwitch({ lang, className, tone = "light", plain }: { lang: Lang; className?: string; tone?: "light" | "dark"; plain?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const set = (l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  };
  if (plain) {
    // Text-only switch for the pharmacy websites: "English / हिंदी", the current language in the text colour.
    return (
      <div className={cn("inline-flex items-center text-sm", pending && "opacity-60", className)} role="group" aria-label="Language / भाषा">
        {(["en", "hi"] as const).map((l, i) => (
          <span key={l} className="inline-flex items-center">
            {i > 0 && <span className={cn("px-1", tone === "dark" ? "text-white/30" : "text-site-line")} aria-hidden>/</span>}
            <button type="button" onClick={() => set(l)} aria-pressed={lang === l} className={cn("rounded px-1 py-1 transition-colors", tone === "dark" ? (lang === l ? "font-medium text-white" : "text-white/60 hover:text-white") : lang === l ? "font-medium text-site-ink" : "text-site-muted hover:text-site-ink")}>
              {l === "en" ? "English" : <span className="font-deva-sys">हिंदी</span>}
            </button>
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-lg border p-0.5 text-xs font-medium", tone === "dark" ? "border-white/20" : "", pending && "opacity-60", className)} role="group" aria-label="Language / भाषा">
      <Languages className={cn("ml-1 size-3.5", tone === "dark" ? "text-white/70" : "text-muted-foreground")} aria-hidden />
      {(["en", "hi"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => set(l)}
          aria-pressed={lang === l}
          className={cn(
            "rounded-md px-2 py-1 transition-colors",
            lang === l ? (tone === "dark" ? "bg-white text-secondary" : "bg-primary text-primary-foreground") : tone === "dark" ? "text-white/80 hover:bg-white/10" : "text-foreground/85 hover:bg-muted",
          )}
        >
          {l === "en" ? "English" : <span className="font-deva-sys">हिंदी</span>}
        </button>
      ))}
    </div>
  );
}
