"use client";

import { formatIST } from "@pharmasetu/shared";
import { useState } from "react";
import { toast } from "sonner";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, Dialog, Field, Input, PageHeader, Select, Table, TBody, TD, TH, THead, TR, Textarea } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Row { tenant: { id: string; name: string; slug: string; isDemo: boolean }; status: string; plan: { key: string; name: string } | null; startsAt: string | null; endsAt: string | null; graceEndsAt: string | null; notes: string | null }
const variant = (s: string) => (s === "ACTIVE" ? "success" : s === "TRIAL" ? "default" : s === "GRACE" ? "warning" : s === "NONE" ? "muted" : "danger") as "success";

export default function AdminSubscriptions() {
  const { data, reload } = useFetch<{ items: Row[] }>("/api/admin/subscriptions");
  const { data: plans } = useFetch<{ items: { key: string; name: string; isActive: boolean }[] }>("/api/admin/plans");
  const [target, setTarget] = useState<Row | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ planKey: "", status: "ACTIVE", startsAt: today, endsAt: "", graceDays: 15, notes: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const open = (r: Row) => {
    const end = new Date(Date.now() + 365 * 86_400_000).toISOString().slice(0, 10);
    setF({ planKey: r.plan?.key ?? plans?.items[0]?.key ?? "", status: "ACTIVE", startsAt: today, endsAt: end, graceDays: 15, notes: "" });
    setErr(null);
    setTarget(r);
  };
  const save = async () => {
    if (!target) return;
    setBusy(true);
    setErr(null);
    try {
      await api("/api/admin/subscriptions", { body: { tenantId: target.tenant.id, ...f, notes: f.notes || undefined } });
      toast.success("Subscription updated");
      setTarget(null);
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Subscriptions" description="Manual activation, renewal and expiry. Each change creates a new record so history is kept." />
      <Alert variant="info" className="mb-4">Payment collection is not integrated in this MVP. Record offline payments here. An expired subscription restricts editing but never hides a pharmacy’s published disclosures.</Alert>
      <Card>
        {!data ? <LoadingRows /> : (
          <Table>
            <THead><tr><TH>Pharmacy</TH><TH>Plan</TH><TH>Status</TH><TH>From</TH><TH>Until</TH><TH>Grace until</TH><TH>Notes</TH><TH /></tr></THead>
            <TBody>
              {data.items.map((r) => (
                <TR key={r.tenant.id}>
                  <TD className="font-medium">{r.tenant.name}{r.tenant.isDemo && <Badge variant="warning" className="ml-1">Demo</Badge>}</TD>
                  <TD>{r.plan?.name ?? "—"}</TD>
                  <TD><Badge variant={variant(r.status)}>{r.status}</Badge></TD>
                  <TD className="text-xs">{r.startsAt ? formatIST(r.startsAt, "date") : "—"}</TD>
                  <TD className="text-xs">{r.endsAt ? formatIST(r.endsAt, "date") : "—"}</TD>
                  <TD className="text-xs">{r.graceEndsAt ? formatIST(r.graceEndsAt, "date") : "—"}</TD>
                  <TD className="max-w-48 truncate text-xs text-muted-foreground">{r.notes ?? "—"}</TD>
                  <TD><Button size="sm" variant="outline" onClick={() => open(r)}>Set plan</Button></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)} title={`Subscription — ${target?.tenant.name}`} footer={<><Button variant="outline" onClick={() => setTarget(null)}>Cancel</Button><Button onClick={save} loading={busy} disabled={!f.planKey}>Save</Button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          {err && <Alert variant="danger" className="sm:col-span-2">{err}</Alert>}
          <Field label="Plan" htmlFor="s-plan"><Select id="s-plan" className="h-10" value={f.planKey} onChange={(e) => setF({ ...f, planKey: e.target.value })}>{plans?.items.map((p) => <option key={p.key} value={p.key}>{p.name}{p.isActive ? "" : " (hidden)"}</option>)}</Select></Field>
          <Field label="Status" htmlFor="s-status"><Select id="s-status" className="h-10" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{["TRIAL", "ACTIVE", "GRACE", "EXPIRED", "CANCELLED"].map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Starts" htmlFor="s-start"><Input id="s-start" type="date" className="h-10" value={f.startsAt} onChange={(e) => setF({ ...f, startsAt: e.target.value })} /></Field>
          <Field label="Ends" htmlFor="s-end"><Input id="s-end" type="date" className="h-10" value={f.endsAt} onChange={(e) => setF({ ...f, endsAt: e.target.value })} /></Field>
          <Field label="Grace period (days)" htmlFor="s-grace"><Input id="s-grace" type="number" min={0} max={90} className="h-10" value={f.graceDays} onChange={(e) => setF({ ...f, graceDays: Number(e.target.value) })} /></Field>
          <Field label="Notes" htmlFor="s-notes" className="sm:col-span-2" hint="e.g. Paid by bank transfer, reference no."><Textarea id="s-notes" rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
        </div>
      </Dialog>
    </div>
  );
}
