"use client";

import type { MeResponse } from "@pharmasetu/shared";
import { Activity, Building2, CreditCard, Inbox, LayoutDashboard, LogOut, Menu, Moon, Package, Settings, Shield, Sun, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { logout, ShellSkeleton, useDarkMode } from "@/components/dashboard/shell";
import { Logo } from "@/components/marketing/logo";
import { Badge, Button } from "@/components/ui";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/pharmacies", label: "Pharmacies", icon: Building2 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/plans", label: "Plans", icon: Package },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/admin/leads", label: "Demo requests", icon: Inbox },
  { href: "/admin/activity", label: "Audit log", icon: Activity },
  { href: "/admin/settings", label: "Regulatory settings", icon: Settings },
];

const AdminCtx = createContext<MeResponse | null>(null);
export const useAdmin = () => useContext(AdminCtx)!;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [open, setOpen] = useState(false);
  const { dark, toggle } = useDarkMode();

  useEffect(() => {
    api<MeResponse>("/api/auth/me")
      .then((m) => {
        if (!m.user.isPlatformAdmin) router.replace("/dashboard");
        else setMe(m);
      })
      .catch(() => router.replace(`/login?next=${encodeURIComponent(window.location.pathname)}`));
  }, [router]);
  useEffect(() => setOpen(false), [pathname]);

  if (!me) return <ShellSkeleton />;

  const nav = (
    <nav className="space-y-1 p-3" aria-label="Admin">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors", active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
            <Icon className="size-4" /> {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <AdminCtx.Provider value={me}>
      <div className="min-h-screen bg-background">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r bg-card lg:block">
          <div className="flex h-16 items-center gap-2 border-b px-4"><Logo /><Badge variant="navy">Admin</Badge></div>
          {nav}
        </aside>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-64 bg-card shadow-xl">
              <div className="flex h-16 items-center justify-between border-b px-4"><Logo /><Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu"><X /></Button></div>
              {nav}
            </aside>
          </div>
        )}
        <div className="lg:pl-60">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></Button>
            <Shield className="size-4 text-primary" />
            <span className="text-sm font-semibold">Platform administration</span>
            {me.user.isDemo && <Badge variant="warning">Demo admin</Badge>}
            <span className="flex-1" />
            <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle dark mode">{dark ? <Sun /> : <Moon />}</Button>
            <span className="hidden text-sm text-muted-foreground sm:block">{me.user.email}</span>
            <Button variant="ghost" size="icon" onClick={() => logout(router)} aria-label="Sign out" data-testid="logout"><LogOut /></Button>
          </header>
          <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </AdminCtx.Provider>
  );
}
