"use client";

import { formatIST, type DashboardOverview } from "@pharmasetu/shared";
import { AlertTriangle, ArrowRight, Boxes, CalendarClock, CheckCircle2, ClipboardCheck, Globe, PackageX, Pill, Send, TriangleAlert, UserCheck } from "lucide-react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dueText, FreshnessBadge, StatCard } from "@/components/dashboard/widgets";
import { useSession } from "@/components/dashboard/session";
import { Alert, Badge, buttonVariants, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, Progress, Skeleton } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export default function DashboardHome() {
  const { t, can, me } = useSession();
  const { data: d, error } = useFetch<DashboardOverview>(t("/dashboard"));

  if (error) return <Alert variant="danger" title="Could not load dashboard">{error}</Alert>;
  if (!d)
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
        <Skeleton className="h-72" />
      </div>
    );

  const f = d.freshness;
  const chartData = d.publicationHistory.map((p) => ({ date: formatIST(p.publishedAt, "date").slice(0, 6), "In stock": p.inStock, Low: p.lowStock, Out: p.outOfStock }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${me.user.name.split(" ")[0]}`}
        description={<>Here is the disclosure status of <strong>{d.tenant.name}</strong> today.</>}
        actions={
          can("stock.prepare") && (
            <Link href="/dashboard/stock-publications" className={buttonVariants()}>
              <Send /> {f.state === "NEVER" ? "Publish first stock update" : "Prepare stock update"}
            </Link>
          )
        }
      />

      {f.state === "OVERDUE" && (
        <Alert variant="danger" icon={<AlertTriangle />} title="Weekly stock update overdue">
          {dueText(f)}. Your public website currently shows a freshness warning to visitors.{" "}
          <Link href="/dashboard/stock-publications" className="font-semibold underline">Publish now</Link>
        </Alert>
      )}
      {f.state === "DUE_SOON" && (
        <Alert variant="warning" icon={<CalendarClock />} title="Weekly stock update due soon">{dueText(f)}.</Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total medicines" value={d.counts.totalMedicines} hint={`${d.counts.archived} archived`} icon={<Pill />} href="/dashboard/medicines" testId="stat-total" />
        <StatCard label="In stock" value={d.counts.inStock} icon={<CheckCircle2 />} tone="success" href="/dashboard/medicines?availability=IN_STOCK" testId="stat-instock" />
        <StatCard label="Low stock" value={d.counts.lowStock} icon={<TriangleAlert />} tone="warning" href="/dashboard/medicines?availability=LOW_STOCK" testId="stat-low" />
        <StatCard label="Out of stock" value={d.counts.outOfStock} icon={<PackageX />} tone="danger" href="/dashboard/medicines?availability=OUT_OF_STOCK" testId="stat-out" />
        <StatCard label="Expiring inventory" value={d.counts.expiringSoon} hint={d.counts.expired ? `${d.counts.expired} with expired batches` : "Within alert window"} icon={<Boxes />} tone={d.counts.expired ? "danger" : "warning"} href="/dashboard/inventory" />
        <StatCard
          label="Last published stock update"
          value={<span className="text-base">{d.lastPublication ? formatIST(d.lastPublication.publishedAt) : "Never"}</span>}
          hint={<FreshnessBadge f={f} />}
          icon={<Send />}
          href="/dashboard/stock-publications"
          testId="stat-last-published"
        />
        <StatCard label="Next weekly update deadline" value={<span className="text-base">{f.nextDueAt ? formatIST(f.nextDueAt) : "—"}</span>} hint={`${d.draftChangesSinceLastPublication} unpublished change(s)`} icon={<CalendarClock />} tone={f.state === "OVERDUE" ? "danger" : f.state === "DUE_SOON" ? "warning" : "default"} />
        <StatCard label="Profile completion" value={`${d.profileCompletion}%`} hint={<Progress value={d.profileCompletion} className="mt-1" />} icon={<UserCheck />} href="/dashboard/settings" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Stock publication history</CardTitle>
            <CardDescription>Availability across your last {d.publicationHistory.length} confirmed publications</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ left: -16, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="In stock" stackId="a" fill="#087F72" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Low" stackId="a" fill="#E0A100" />
                  <Bar dataKey="Out" stackId="a" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="grid h-full place-items-center text-sm text-muted-foreground">No publications yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Disclosure readiness <Badge variant={d.readiness.percent === 100 ? "success" : "warning"}>{d.readiness.percent}%</Badge>
            </CardTitle>
            <CardDescription>Informational checklist — not a government certification.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Progress value={d.readiness.percent} />
            {d.readiness.missing.length === 0 ? (
              <p className="text-sm text-success-fg">All applicable items are complete.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {d.readiness.missing.slice(0, 5).map((m) => (
                  <li key={m} className="flex gap-2 text-muted-foreground"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-warning-fg" />{m}</li>
                ))}
              </ul>
            )}
            <Link href="/dashboard/compliance" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              <ClipboardCheck className="size-4" /> Open checklist <ArrowRight className="size-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Latest changes recorded in the audit log</CardDescription>
            </div>
            {can("activity.view") && <Link href="/dashboard/activity" className="text-sm font-medium text-primary">View all</Link>}
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {d.recentActivity.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                  <div>
                    <p>{a.summary}</p>
                    <p className="text-xs text-muted-foreground">{a.userName ?? "System"}</p>
                  </div>
                  <time className="shrink-0 text-xs text-muted-foreground">{formatIST(a.createdAt)}</time>
                </li>
              ))}
              {d.recentActivity.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No activity yet.</li>}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Medicines by category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {d.categoryBreakdown.slice(0, 8).map((c) => {
              const pct = d.counts.totalMedicines ? Math.round((c.count / d.counts.totalMedicines) * 100) : 0;
              return (
                <div key={c.name}>
                  <div className="flex justify-between text-sm"><span>{c.name}</span><span className="tabular-nums text-muted-foreground">{c.count}</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary/80" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className={cn("rounded-lg p-2", d.websitePublished ? "bg-success-bg text-success-fg" : "bg-warning-bg text-warning-fg")}><Globe className="size-5" /></span>
          <div>
            <p className="font-medium">Public website is {d.websitePublished ? "live" : "switched off"}</p>
            <p className="text-sm text-muted-foreground break-all">{d.publicUrl}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <a href={d.publicUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>Open website</a>
          <Link href="/dashboard/qr-code" className={buttonVariants({ variant: "secondary" })}>QR poster</Link>
        </div>
      </Card>
      {d.subscription?.planName && <p className="text-xs text-muted-foreground">Plan: {d.subscription.planName} · {d.subscription.status}{d.subscription.endsAt ? ` · renews/ends ${formatIST(d.subscription.endsAt, "date")}` : ""}</p>}
    </div>
  );
}
