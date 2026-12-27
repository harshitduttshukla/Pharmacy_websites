"use client";

import { formatIST, TENANT_TYPE_LABELS, TENANT_TYPES, type Freshness, type ReadinessReport, type TenantType } from "@pharmasetu/shared";
import { ArrowLeft, Ban, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { statusVariant } from "@/components/admin/admin-utils";
import { dueText, FreshnessBadge } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle, ConfirmDialog, Dialog, Field, PageHeader, Progress, Select, Skeleton, Table, TBody, TD, TH, THead, TR, Textarea } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Detail {
  id: string; name: string; slug: string; type: TenantType; status: string; isDemo: boolean; suspendedAt: string | null; suspendedReason: string | null; createdAt: string; publicUrl: string; websitePublished: boolean;
  profile: { city: string | null; phone: string | null; licenceHolderName: string | null } | null;
  counts: { medicines: number; licences: number; pharmacists: number; imports: number; inventory: Record<string, number> };
  members: { id: string; role: string; status: string; user: { id: string; email: string; name: string; lastLoginAt: string | null; status: string } }[];
  publications: { id: string; publishedAt: string; itemCount: number; publishedByName: string | null }[];
  freshness: Freshness;
  readiness: ReadinessReport;
  subscription: { status: string; plan: { key: string; name: string } | null; endsAt: string | null; graceEndsAt: string | null };
  activity: { id: string; action: string; summary: string; userName: string | null; createdAt: string }[];
}

export default function AdminPharmacyDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: d, reload, error } = useFetch<Detail>(`/api/admin/tenants/${id}`);
  const [suspend, setSuspend] = useState(false);
  const [reason, setReason] = useState("");
  const [activate, setActivate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState<TenantType | null>(null);

  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!d) return <Skeleton className="h-96" />;

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(msg);
      setSuspend(false);
      setActivate(false);
      setType(null);
      setReason("");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/admin/pharmacies" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Pharmacies</Link>
      <PageHeader
        title={d.name}
        description={<span className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs">/{d.slug}</span><Badge variant={statusVariant(d.status)}>{d.status.toLowerCase()}</Badge>{d.isDemo && <Badge variant="warning">Demo</Badge>}<span>{TENANT_TYPE_LABELS[d.type].en}</span></span>}
        actions={
          <>
            <a href={d.publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted"><ExternalLink className="size-4" /> Public site</a>
            <Button variant="outline" onClick={() => setType(d.type)}>Change type</Button>
            {d.status === "SUSPENDED" || d.status === "ONBOARDING" ? (
              <Button onClick={() => setActivate(true)} data-testid="activate-tenant"><CheckCircle2 /> {d.status === "SUSPENDED" ? "Reactivate" : "Activate"}</Button>
            ) : (
              <Button variant="destructive" onClick={() => setSuspend(true)} data-testid="suspend-tenant"><Ban /> Suspend</Button>
            )}
          </>
        }
      />
      {d.status === "SUSPENDED" && <Alert variant="danger" title={`Suspended ${d.suspendedAt ? formatIST(d.suspendedAt) : ""}`}>{d.suspendedReason}. The public site and dashboard are unavailable while suspended.</Alert>}

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="p-4"><p className="text-sm text-muted-foreground">Medicines</p><p className="text-2xl font-semibold">{d.counts.medicines}</p><p className="text-xs text-muted-foreground">{d.counts.inventory.IN_STOCK ?? 0} in · {d.counts.inventory.LOW_STOCK ?? 0} low · {d.counts.inventory.OUT_OF_STOCK ?? 0} out</p></Card>
        <Card className="p-4"><p className="text-sm text-muted-foreground">Stock publication</p><div className="mt-1"><FreshnessBadge f={d.freshness} /></div><p className="mt-1 text-xs text-muted-foreground">{dueText(d.freshness)}</p></Card>
        <Card className="p-4"><p className="text-sm text-muted-foreground">Disclosure readiness</p><p className="text-2xl font-semibold">{d.readiness.percent}%</p><Progress value={d.readiness.percent} /></Card>
        <Card className="p-4"><p className="text-sm text-muted-foreground">Subscription</p><p className="font-semibold">{d.subscription.plan?.name ?? "None"}</p><p className="text-xs text-muted-foreground">{d.subscription.status}{d.subscription.endsAt ? ` · until ${formatIST(d.subscription.endsAt, "date")}` : ""}</p><Link href="/admin/subscriptions" className="text-xs text-primary hover:underline">Manage</Link></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Members</CardTitle></CardHeader>
          <Table>
            <THead><tr><TH>User</TH><TH>Role</TH><TH>Status</TH><TH>Last sign-in</TH></tr></THead>
            <TBody>{d.members.map((m) => <TR key={m.id}><TD>{m.user.name}<p className="text-xs text-muted-foreground">{m.user.email}</p></TD><TD>{m.role}</TD><TD><Badge variant="outline">{m.status}</Badge></TD><TD className="text-xs">{m.user.lastLoginAt ? formatIST(m.user.lastLoginAt) : "Never"}</TD></TR>)}</TBody>
          </Table>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent publications</CardTitle></CardHeader>
          <Table>
            <THead><tr><TH>Published</TH><TH className="text-right">Items</TH><TH>By</TH></tr></THead>
            <TBody>
              {d.publications.map((p) => <TR key={p.id}><TD>{formatIST(p.publishedAt)}</TD><TD className="text-right">{p.itemCount}</TD><TD>{p.publishedByName ?? "—"}</TD></TR>)}
              {d.publications.length === 0 && <tr><TD colSpan={3} className="py-4 text-center text-muted-foreground">None yet</TD></tr>}
            </TBody>
          </Table>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Onboarding & readiness</CardTitle></CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          {d.readiness.items.filter((i) => i.applicable).map((i) => <p key={i.key} className="flex items-center gap-2 text-sm">{i.done ? <CheckCircle2 className="size-4 text-success-fg" /> : <span className="size-4 rounded-full border-2 border-warning-fg" />}{i.label}</p>)}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Tenant activity</CardTitle></CardHeader>
        <Table>
          <THead><tr><TH>When</TH><TH>Who</TH><TH>Description</TH></tr></THead>
          <TBody>{d.activity.map((a) => <TR key={a.id}><TD className="whitespace-nowrap text-xs">{formatIST(a.createdAt)}</TD><TD>{a.userName ?? "System"}</TD><TD>{a.summary}</TD></TR>)}</TBody>
        </Table>
      </Card>
      <p className="text-xs text-muted-foreground">For privacy, the admin console shows aggregate counts only and does not provide access to a pharmacy’s private inventory, purchase prices or documents, and offers no impersonation.</p>

      <Dialog open={suspend} onOpenChange={setSuspend} title={`Suspend ${d.name}?`} description="Members will be signed out, the dashboard is blocked and the public website is taken offline until reactivated." footer={<><Button variant="outline" onClick={() => setSuspend(false)}>Cancel</Button><Button variant="destructive" disabled={reason.trim().length < 3} loading={busy} onClick={() => act(() => api(`/api/admin/tenants/${d.id}/suspend`, { body: { reason } }), "Pharmacy suspended")} data-testid="confirm-suspend">Suspend</Button></>}>
        <Field label="Reason (recorded in the audit log)" htmlFor="reason" required><Textarea id="reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
      </Dialog>
      <ConfirmDialog open={activate} onOpenChange={setActivate} title={`${d.status === "SUSPENDED" ? "Reactivate" : "Activate"} ${d.name}?`} description="Members can sign in again and the public website becomes available (if switched on)." confirmLabel={d.status === "SUSPENDED" ? "Reactivate" : "Activate"} loading={busy} onConfirm={() => act(() => api(`/api/admin/tenants/${d.id}/activate`, { method: "POST" }), "Pharmacy activated")} />
      <Dialog open={!!type} onOpenChange={(o) => !o && setType(null)} title="Change pharmacy type" description="Switching to hospital/inpatient enables PTR/PTC disclosure; switching to retail disables it." size="sm" footer={<><Button variant="outline" onClick={() => setType(null)}>Cancel</Button><Button loading={busy} onClick={() => act(() => api(`/api/admin/tenants/${d.id}`, { method: "PUT", body: { type } }), "Type updated")}>Save</Button></>}>
        <Select className="h-10" value={type ?? d.type} onChange={(e) => setType(e.target.value as TenantType)} aria-label="Pharmacy type">{TENANT_TYPES.map((t) => <option key={t} value={t}>{TENANT_TYPE_LABELS[t].en}</option>)}</Select>
      </Dialog>
    </div>
  );
}
