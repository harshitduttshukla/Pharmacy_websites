"use client";

import { formatINR, formatIST } from "@pharmasetu/shared";
import { Check, CreditCard, Info } from "lucide-react";
import { useSession } from "@/components/dashboard/session";
import { Alert, Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, PageHeader, Progress, Skeleton, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { cn } from "@/lib/utils";

interface Plan { key: string; name: string; description: string | null; priceMonthlyInr: string; priceYearlyInr: string; maxMedicines: number; maxStaff: number; maxBranches: number; features: string[] }
interface SubRes {
  status: string;
  restricted: boolean;
  limits: { maxMedicines: number; maxStaff: number };
  features: string[];
  usage: { medicines: number; staff: number };
  current: { plan: Plan; startsAt: string; endsAt: string | null; graceEndsAt: string | null; billingProvider: string } | null;
  history: { id: string; plan: string; status: string; startsAt: string; endsAt: string | null; notes: string | null }[];
  plans: Plan[];
}

const FEATURE_LABELS: Record<string, string> = {
  excel_import: "Excel / CSV import",
  hospital_mode: "Hospital PTR/PTC disclosure",
  price_lists: "Manufacturer price lists",
  custom_domain: "Custom domain (when enabled)",
  multi_branch: "Multiple branches",
  staff_accounts: "Staff accounts",
};

export default function SubscriptionPage() {
  const { t } = useSession();
  const { data } = useFetch<SubRes>(t("/subscription"));
  if (!data) return <Skeleton className="h-96" />;
  const cur = data.current;
  const limit = (used: number, max: number) => (max > 0 ? Math.round((used / max) * 100) : 0);
  const statusVariant = data.status === "ACTIVE" ? "success" : data.status === "TRIAL" ? "default" : data.status === "GRACE" ? "warning" : "danger";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Subscription" description="Plans are activated manually by the PharmaSetu team in this version. Online payment is not yet available." />
      {data.status === "GRACE" && <Alert variant="warning" title="Subscription in grace period">Renew before {cur?.graceEndsAt ? formatIST(cur.graceEndsAt, "date") : "the grace period ends"} to keep editing. Your published disclosures stay visible.</Alert>}
      {data.restricted && <Alert variant="danger" title="Subscription expired">Editing features are limited. Your public website and last publication remain visible so required disclosures are not removed. Contact PharmaSetu to renew.</Alert>}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5 md:col-span-1">
          <p className="text-sm text-muted-foreground">Current plan</p>
          <p className="mt-1 text-xl font-semibold">{cur?.plan.name ?? "No plan"}</p>
          <Badge variant={statusVariant} className="mt-2">{data.status}</Badge>
          {cur && (
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Started</dt><dd>{formatIST(cur.startsAt, "date")}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Renews / ends</dt><dd>{cur.endsAt ? formatIST(cur.endsAt, "date") : "—"}</dd></div>
              {cur.graceEndsAt && <div className="flex justify-between"><dt className="text-muted-foreground">Grace until</dt><dd>{formatIST(cur.graceEndsAt, "date")}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Billing</dt><dd className="capitalize">{cur.billingProvider.toLowerCase()}</dd></div>
            </dl>
          )}
        </Card>
        <Card className="space-y-4 p-5 md:col-span-2">
          <p className="font-medium">Usage</p>
          <div>
            <div className="flex justify-between text-sm"><span>Active medicines</span><span className="tabular-nums">{data.usage.medicines}{data.limits.maxMedicines ? ` / ${data.limits.maxMedicines}` : " (unlimited)"}</span></div>
            {data.limits.maxMedicines > 0 && <Progress value={limit(data.usage.medicines, data.limits.maxMedicines)} className="mt-1" />}
          </div>
          <div>
            <div className="flex justify-between text-sm"><span>Staff accounts</span><span className="tabular-nums">{data.usage.staff}{data.limits.maxStaff ? ` / ${data.limits.maxStaff}` : ""}</span></div>
            {data.limits.maxStaff > 0 && <Progress value={limit(data.usage.staff, data.limits.maxStaff)} className="mt-1" />}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.features.map((f) => <Badge key={f} variant="outline"><Check className="size-3" />{FEATURE_LABELS[f] ?? f}</Badge>)}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Available plans</CardTitle><CardDescription>Prices in ₹, exclusive of applicable taxes. To change plan, contact PharmaSetu — activation is manual.</CardDescription></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {data.plans.map((p) => (
            <div key={p.key} className={cn("flex flex-col rounded-xl border p-4", cur?.plan.key === p.key && "border-primary ring-1 ring-primary")}>
              <p className="font-semibold">{p.name}</p>
              {p.description && <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>}
              <p className="mt-3 text-2xl font-semibold">{formatINR(p.priceMonthlyInr)}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
              <p className="text-xs text-muted-foreground">or {formatINR(p.priceYearlyInr)}/year</p>
              <ul className="mt-3 flex-1 space-y-1 text-xs">
                <li>{p.maxMedicines ? `Up to ${p.maxMedicines.toLocaleString("en-IN")} medicines` : "Unlimited medicines"}</li>
                <li>{p.maxStaff} staff account(s) · {p.maxBranches} branch(es)</li>
                {p.features.map((f) => <li key={f} className="flex gap-1"><Check className="size-3 text-success-fg" />{FEATURE_LABELS[f] ?? f}</li>)}
              </ul>
              {cur?.plan.key === p.key && <Badge variant="success" className="mt-3 self-start">Current plan</Badge>}
            </div>
          ))}
        </CardContent>
      </Card>

      <Alert variant="info" icon={<CreditCard />}>Online payments (Razorpay) are planned. The billing system is built to support them, but no card or UPI details are collected in this version.</Alert>

      <Card>
        <CardHeader><CardTitle>History</CardTitle></CardHeader>
        <Table>
          <THead><tr><TH>Plan</TH><TH>Status</TH><TH>From</TH><TH>To</TH><TH>Notes</TH></tr></THead>
          <TBody>
            {data.history.map((h) => (
              <TR key={h.id}><TD>{h.plan}</TD><TD><Badge variant="outline">{h.status}</Badge></TD><TD>{formatIST(h.startsAt, "date")}</TD><TD>{h.endsAt ? formatIST(h.endsAt, "date") : "—"}</TD><TD className="text-muted-foreground">{h.notes ?? "—"}</TD></TR>
            ))}
            {data.history.length === 0 && <tr><TD colSpan={5} className="py-6 text-center text-muted-foreground"><Info className="mr-1 inline size-4" />No subscription history.</TD></tr>}
          </TBody>
        </Table>
      </Card>
    </div>
  );
}
