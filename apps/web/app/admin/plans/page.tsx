"use client";

import { formatINR } from "@pharmasetu/shared";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, Checkbox, Dialog, Field, Input, PageHeader, Table, TBody, TD, TH, THead, TR, Textarea } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Plan { id: string; key: string; name: string; description: string | null; priceMonthlyInr: string; priceYearlyInr: string; maxMedicines: number; maxStaff: number; maxBranches: number; features: string[]; isActive: boolean; sortOrder: number; subscriptionCount?: number }
const FEATURES = ["excel_import", "hospital_mode", "price_lists", "custom_domain", "multi_branch", "staff_accounts"];
const blank: Omit<Plan, "id"> = { key: "", name: "", description: "", priceMonthlyInr: "0", priceYearlyInr: "0", maxMedicines: 500, maxStaff: 1, maxBranches: 1, features: [], isActive: true, sortOrder: 0 };

export default function AdminPlans() {
  const { data, reload } = useFetch<{ items: Plan[] }>("/api/admin/plans");
  const [edit, setEdit] = useState<(Omit<Plan, "id"> & { id?: string }) | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!edit) return;
    setBusy(true);
    setErr(null);
    setErrors({});
    try {
      const { id, subscriptionCount: _c, ...body } = edit;
      void _c;
      if (id) await api(`/api/admin/plans/${id}`, { method: "PUT", body });
      else await api("/api/admin/plans", { body });
      toast.success("Plan saved");
      setEdit(null);
      reload();
    } catch (e) {
      if (e instanceof ApiError) setErrors(Object.fromEntries(Object.entries(e.fieldErrors ?? {}).map(([k, v]) => [k, String(Array.isArray(v) ? v[0] : v)])));
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Subscription plans" description="Plans shown on the pricing page and used for feature limits." actions={<Button onClick={() => { setErrors({}); setErr(null); setEdit({ ...blank }); }}><Plus /> New plan</Button>} />
      <Card>
        {!data ? <LoadingRows /> : (
          <Table>
            <THead><tr><TH>Plan</TH><TH className="text-right">Monthly</TH><TH className="text-right">Yearly</TH><TH>Limits</TH><TH>Features</TH><TH>Status</TH><TH className="text-right">Subs</TH><TH /></tr></THead>
            <TBody>
              {data.items.map((p) => (
                <TR key={p.id}>
                  <TD><p className="font-medium">{p.name}</p><p className="font-mono text-xs text-muted-foreground">{p.key}</p></TD>
                  <TD className="text-right tabular-nums">{formatINR(p.priceMonthlyInr)}</TD>
                  <TD className="text-right tabular-nums">{formatINR(p.priceYearlyInr)}</TD>
                  <TD className="text-xs">{p.maxMedicines || "∞"} medicines · {p.maxStaff} staff · {p.maxBranches} branch</TD>
                  <TD className="max-w-60 text-xs">{p.features.join(", ") || "—"}</TD>
                  <TD><Badge variant={p.isActive ? "success" : "muted"}>{p.isActive ? "Active" : "Hidden"}</Badge></TD>
                  <TD className="text-right tabular-nums">{p.subscriptionCount ?? 0}</TD>
                  <TD><Button size="icon" variant="ghost" aria-label={`Edit ${p.name}`} onClick={() => { setErrors({}); setErr(null); setEdit({ ...p, description: p.description ?? "" }); }}><Pencil /></Button></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? `Edit ${edit.name}` : "New plan"} size="lg" footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save} loading={busy}>Save plan</Button></>}>
        {edit && (
          <div className="grid gap-3 sm:grid-cols-2">
            {err && <Alert variant="danger" className="sm:col-span-2">{err}</Alert>}
            <Field label="Key" htmlFor="p-key" error={errors.key} hint="UPPER_SNAKE, cannot be changed later"><Input id="p-key" className="h-10 font-mono" disabled={!!edit.id} value={edit.key} onChange={(e) => setEdit({ ...edit, key: e.target.value.toUpperCase() })} /></Field>
            <Field label="Name" htmlFor="p-name" error={errors.name}><Input id="p-name" className="h-10" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Description" htmlFor="p-desc" className="sm:col-span-2"><Textarea id="p-desc" rows={2} value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
            <Field label="Monthly price (₹)" htmlFor="p-m" error={errors.priceMonthlyInr}><Input id="p-m" className="h-10" value={edit.priceMonthlyInr} onChange={(e) => setEdit({ ...edit, priceMonthlyInr: e.target.value })} /></Field>
            <Field label="Yearly price (₹)" htmlFor="p-y" error={errors.priceYearlyInr}><Input id="p-y" className="h-10" value={edit.priceYearlyInr} onChange={(e) => setEdit({ ...edit, priceYearlyInr: e.target.value })} /></Field>
            <Field label="Max medicines (0 = unlimited)" htmlFor="p-med"><Input id="p-med" type="number" className="h-10" value={edit.maxMedicines} onChange={(e) => setEdit({ ...edit, maxMedicines: Number(e.target.value) })} /></Field>
            <Field label="Max staff" htmlFor="p-staff"><Input id="p-staff" type="number" className="h-10" value={edit.maxStaff} onChange={(e) => setEdit({ ...edit, maxStaff: Number(e.target.value) })} /></Field>
            <Field label="Max branches" htmlFor="p-br"><Input id="p-br" type="number" className="h-10" value={edit.maxBranches} onChange={(e) => setEdit({ ...edit, maxBranches: Number(e.target.value) })} /></Field>
            <Field label="Sort order" htmlFor="p-sort"><Input id="p-sort" type="number" className="h-10" value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-medium">Features</p>
              <div className="grid grid-cols-2 gap-2">{FEATURES.map((f) => <Checkbox key={f} label={f} checked={edit.features.includes(f)} onChange={(e) => setEdit({ ...edit, features: e.target.checked ? [...edit.features, f] : edit.features.filter((x) => x !== f) })} />)}</div>
            </div>
            <Checkbox className="sm:col-span-2" label="Active (visible on pricing page and assignable)" checked={edit.isActive} onChange={(e) => setEdit({ ...edit, isActive: e.target.checked })} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
