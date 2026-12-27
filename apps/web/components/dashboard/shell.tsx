"use client";

import type { Permission } from "@pharmasetu/shared";
import {
  Activity,
  Bell,
  Boxes,
  ChevronsLeft,
  ChevronsRight,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  FileBadge,
  FileSpreadsheet,
  FolderTree,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Pill,
  QrCode,
  ReceiptText,
  Send,
  Settings,
  Sun,
  UserRound,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/marketing/logo";
import { Badge, Button, Select } from "@/components/ui";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useSession } from "./session";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; perm?: Permission };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    group: "Inventory",
    items: [
      { href: "/dashboard/medicines", label: "Medicines", icon: Pill, perm: "medicines.read" },
      { href: "/dashboard/inventory", label: "Stock & expiry", icon: Boxes, perm: "medicines.read" },
      { href: "/dashboard/categories", label: "Categories", icon: FolderTree, perm: "medicines.read" },
      { href: "/dashboard/import-export", label: "Import / export", icon: FileSpreadsheet, perm: "inventory.import" },
      { href: "/dashboard/stock-publications", label: "Stock publishing", icon: Send, perm: "medicines.read" },
    ],
  },
  {
    group: "Disclosures",
    items: [
      { href: "/dashboard/licences", label: "Licences", icon: FileBadge },
      { href: "/dashboard/pharmacists", label: "Pharmacists", icon: UserRound },
      { href: "/dashboard/price-lists", label: "Price lists", icon: ReceiptText },
      { href: "/dashboard/compliance", label: "Disclosure readiness", icon: ClipboardCheck },
      { href: "/dashboard/qr-code", label: "QR code & poster", icon: QrCode },
      { href: "/dashboard/website", label: "Website", icon: Globe },
    ],
  },
  {
    group: "Account",
    items: [
      { href: "/dashboard/staff", label: "Staff", icon: Users, perm: "staff.manage" },
      { href: "/dashboard/activity", label: "Activity log", icon: Activity, perm: "activity.view" },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
      { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard, perm: "subscription.view" },
    ],
  },
];

export function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const v = localStorage.getItem("ps_theme") === "dark";
    setDark(v);
    document.documentElement.classList.toggle("dark", v);
    return () => document.documentElement.classList.remove("dark");
  }, []);
  const toggle = () => {
    setDark((d) => {
      const n = !d;
      localStorage.setItem("ps_theme", n ? "dark" : "light");
      document.documentElement.classList.toggle("dark", n);
      return n;
    });
  };
  return { dark, toggle };
}

export async function logout(router: ReturnType<typeof useRouter>) {
  await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
  router.replace("/login");
  router.refresh();
}

interface NotificationItem { id: string; title: string; body: string; href: string | null; readAt: string | null; createdAt: string; type: string }

function Notifications() {
  const { t } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data, reload } = useFetch<{ items: NotificationItem[]; unread: number }>(t("/notifications"));
  return (
    <div className="relative">
      <Button variant="ghost" size="icon" onClick={() => setOpen((o) => !o)} aria-label={`Notifications${data?.unread ? ` (${data.unread} unread)` : ""}`}>
        <Bell />
        {Boolean(data?.unread) && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />}
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border bg-card shadow-xl">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <p className="text-sm font-semibold">Notifications</p>
              {Boolean(data?.unread) && (
                <button className="text-xs text-primary hover:underline" onClick={async () => { await api(t("/notifications/read-all"), { method: "POST" }); void reload(); }}>
                  Mark all read
                </button>
              )}
            </div>
            <ul className="max-h-96 divide-y overflow-y-auto">
              {data?.items.length ? (
                data.items.map((n) => (
                  <li key={n.id}>
                    <button
                      className={cn("w-full px-4 py-3 text-left text-sm hover:bg-muted", !n.readAt && "bg-accent/50")}
                      onClick={async () => {
                        await api(t(`/notifications/${n.id}/read`), { method: "POST" }).catch(() => undefined);
                        setOpen(false);
                        void reload();
                        if (n.href) router.push(n.href);
                      }}
                    >
                      <p className="font-medium">{n.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-4 py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { me, membership, can, switchTenant } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { dark, toggle } = useDarkMode();

  useEffect(() => setCollapsed(localStorage.getItem("ps_sidebar") === "1"), []);
  useEffect(() => setMobileOpen(false), [pathname]);
  const toggleCollapse = () => setCollapsed((c) => (localStorage.setItem("ps_sidebar", c ? "0" : "1"), !c));

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));
  const nav = (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Dashboard">
      {NAV.map((g) => {
        const items = g.items.filter((i) => !i.perm || can(i.perm));
        if (!items.length) return null;
        return (
          <div key={g.group}>
            {!collapsed && <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{g.group}</p>}
            <ul className="space-y-0.5">
              {items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    title={collapsed ? i.label : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      isActive(i.href) ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      collapsed && "justify-center",
                    )}
                  >
                    <i.icon className="size-4 shrink-0" />
                    {!collapsed && <span>{i.label}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh bg-mist">
      {/* Desktop sidebar */}
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card transition-[width] lg:flex", collapsed ? "w-[68px]" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b px-4", collapsed && "justify-center px-2")}>
          <Link href="/dashboard">{collapsed ? <Logo className="[&>span:last-child]:hidden" /> : <Logo />}</Link>
        </div>
        {nav}
        <button onClick={toggleCollapse} className="flex items-center gap-2 border-t px-4 py-3 text-xs text-muted-foreground hover:text-foreground" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <ChevronsRight className="mx-auto size-4" /> : <><ChevronsLeft className="size-4" /> Collapse</>}
        </button>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-card shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <Logo />
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X /></Button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/95 px-4 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></Button>
          <div className="min-w-0 flex-1">
            {me.memberships.length > 1 ? (
              <Select value={membership.tenantId} onChange={(e) => switchTenant(e.target.value)} className="h-9 max-w-xs" aria-label="Switch pharmacy">
                {me.memberships.map((m) => <option key={m.tenantId} value={m.tenantId}>{m.tenantName}</option>)}
              </Select>
            ) : (
              <div className="flex min-w-0 items-center gap-2">
                <p className="truncate text-sm font-semibold" data-testid="tenant-name">{membership.tenantName}</p>
                <Badge variant="muted" className="hidden sm:inline-flex">{membership.tenantType === "RETAIL" ? "Retail" : membership.tenantType === "HOSPITAL" ? "Hospital" : "Inpatient"}</Badge>
                {me.user.isDemo && <Badge variant="warning" className="hidden sm:inline-flex">Demo data</Badge>}
              </div>
            )}
          </div>
          <a href={`/p/${membership.tenantSlug}`} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted sm:inline-flex">
            <ExternalLink className="size-4" /> View website
          </a>
          <Notifications />
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>{dark ? <Sun /> : <Moon />}</Button>
          <div className="hidden text-right md:block">
            <p className="text-sm font-medium leading-tight">{me.user.name}</p>
            <p className="text-xs text-muted-foreground">{membership.role === "OWNER" ? "Owner" : "Staff"}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => void logout(router)} aria-label="Sign out" data-testid="logout"><LogOut /></Button>
        </header>
        {membership.tenantStatus === "SUSPENDED" && (
          <div className="bg-danger-bg px-6 py-2 text-sm text-danger-fg">This pharmacy account is suspended. Please contact PharmaSetu support.</div>
        )}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

export function ShellSkeleton() {
  return (
    <div className="flex min-h-dvh bg-mist">
      <div className="hidden w-64 border-r bg-card lg:block" />
      <div className="flex-1 p-8">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />)}
        </div>
      </div>
    </div>
  );
}
