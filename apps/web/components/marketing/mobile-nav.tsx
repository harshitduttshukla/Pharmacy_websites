"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LangSwitch } from "@/components/pharmacy/lang-switch";
import { Button } from "@/components/ui";
import type { Lang } from "@/lib/i18n";

export function MobileNav({ links, lang }: { links: { href: string; label: string }[]; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className="lg:hidden">
      <Button variant="ghost" size="icon" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? <X /> : <Menu />}</Button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b bg-background shadow-lg">
          <nav className="mx-auto flex max-w-7xl flex-col p-4" aria-label="Mobile">
            {links.map((l) => <Link key={l.href} href={l.href} className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted">{l.label}</Link>)}
            <LangSwitch lang={lang} className="mt-3 self-start" />
          </nav>
        </div>
      )}
    </div>
  );
}
