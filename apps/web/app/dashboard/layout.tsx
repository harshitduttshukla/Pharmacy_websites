"use client";

import { DashboardShell, ShellSkeleton } from "@/components/dashboard/shell";
import { SessionProvider } from "@/components/dashboard/session";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider fallback={<ShellSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}
