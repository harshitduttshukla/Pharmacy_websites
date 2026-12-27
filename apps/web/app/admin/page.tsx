"use client";

import { AlertTriangle, Building2, CheckCircle2, Clock, Globe, Inbox, Pill, Send, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "@/components/dashboard/widgets";
import { Alert, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, Skeleton } from "@/components/ui";
import { useFetch } from "@/lib/hooks";

interface Stats {
  tenants: { total: number; active: number; onboarding: number; suspended: number; retail: number; hospital: number; demo: number; websitesLive: number };
  stock: { current: number; dueSoon: number; overdue: number; never: number };
  medicines: number;
  publications7d: number;
  users: number;
  newLeads: number;
  publicationsByWeek: { week: string; publications: number }[];
}

export default function AdminHome() {
  const { data: s, error } = useFetch<Stats>("/api/admin/stats");
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!s) return <div className="grid gap-4 sm:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  return (
    <div className="space-y-6">
      <PageHeader title="Platform overview" description="Live figures from the database. Tenant inventories are not shown here." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pharmacies" value={s.tenants.total} hint={`${s.tenants.retail} retail · ${s.tenants.hospital} hospital · ${s.tenants.demo} demo`} icon={<Building2 />} href="/admin/pharmacies" testId="admin-stat-tenants" />
        <StatCard label="Active / onboarding / suspended" value={`${s.tenants.active} / ${s.tenants.onboarding} / ${s.tenants.suspended}`} icon={<CheckCircle2 />} tone={s.tenants.suspended ? "warning" : "success"} />
        <StatCard label="Websites live" value={s.tenants.websitesLive} icon={<Globe />} />
        <StatCard label="Users" value={s.users} icon={<Users />} href="/admin/users" />
        <StatCard label="Stock current" value={s.stock.current} icon={<CheckCircle2 />} tone="success" />
        <StatCard label="Due soon / overdue / never" value={`${s.stock.dueSoon} / ${s.stock.overdue} / ${s.stock.never}`} icon={s.stock.overdue ? <AlertTriangle /> : <Clock />} tone={s.stock.overdue ? "danger" : "default"} />
        <StatCard label="Active medicines (all tenants)" value={s.medicines.toLocaleString("en-IN")} icon={<Pill />} />
        <StatCard label="New demo requests" value={s.newLeads} icon={<Inbox />} href="/admin/leads" tone={s.newLeads ? "warning" : "default"} />
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Send className="size-4" /> Stock publications per week</CardTitle><CardDescription>{s.publications7d} in the last 7 days</CardDescription></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={s.publicationsByWeek} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickFormatter={(w: string) => w.slice(5)} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} labelFormatter={(w) => `Week ending ${w}`} />
              <Bar dataKey="publications" name="Publications" fill="#087F72" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
