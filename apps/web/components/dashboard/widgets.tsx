"use client";

import { formatIST, type Freshness } from "@pharmasetu/shared";
import { AlertTriangle, CheckCircle2, Clock, CircleDashed } from "lucide-react";
import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, hint, icon, tone = "default", href, testId }: { label: string; value: React.ReactNode; hint?: React.ReactNode; icon?: React.ReactNode; tone?: "default" | "success" | "warning" | "danger"; href?: string; testId?: string }) {
  const toneCls = { default: "text-primary bg-accent", success: "text-success-fg bg-success-bg", warning: "text-warning-fg bg-warning-bg", danger: "text-danger-fg bg-danger-bg" }[tone];
  const inner = (
    <Card className={cn("h-full p-4 transition-colors", href && "hover:border-primary/50")} data-testid={testId}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon && <span className={cn("rounded-lg p-1.5 [&_svg]:size-4", toneCls)}>{icon}</span>}
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </Card>
  );
  return href ? <Link href={href} className="block">{inner}</Link> : inner;
}

export function FreshnessBadge({ f }: { f: Freshness }) {
  const m = {
    CURRENT: { v: "success" as const, icon: <CheckCircle2 className="size-3" />, label: "Updated within 7 days" },
    DUE_SOON: { v: "warning" as const, icon: <Clock className="size-3" />, label: "Update due soon" },
    OVERDUE: { v: "danger" as const, icon: <AlertTriangle className="size-3" />, label: "Weekly update overdue" },
    NEVER: { v: "muted" as const, icon: <CircleDashed className="size-3" />, label: "Never published" },
  }[f.state];
  return <Badge variant={m.v} data-testid="freshness-badge" data-state={f.state}>{m.icon}{m.label}</Badge>;
}

export function dueText(f: Freshness) {
  if (!f.nextDueAt) return "Publish your first stock update";
  const ms = f.msUntilDue ?? 0;
  const days = Math.floor(Math.abs(ms) / 86_400_000);
  const hours = Math.floor((Math.abs(ms) % 86_400_000) / 3_600_000);
  const span = days > 0 ? `${days}d ${hours}h` : `${hours}h`;
  return ms >= 0 ? `Due ${formatIST(f.nextDueAt)} (in ${span})` : `Was due ${formatIST(f.nextDueAt)} (${span} ago)`;
}

export function AvailabilityPill({ value }: { value: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" }) {
  if (value === "IN_STOCK") return <Badge variant="success">In stock</Badge>;
  if (value === "LOW_STOCK") return <Badge variant="warning">Low stock</Badge>;
  return <Badge variant="muted">Out of stock</Badge>;
}

export function LoadingRows({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {Array.from({ length: cols }).map((__, j) => <div key={j} className="h-5 animate-pulse rounded bg-muted" />)}
        </div>
      ))}
    </div>
  );
}
