"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Dialog, Field, Input, PageHeader, Switch, Textarea } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

type LicenceType = { key: string; label: string; description: string };
interface ChecklistItem { id: string; key: string; label: string; labelHi: string | null; description: string | null; isActive: boolean; appliesTo: string[] }

export default function AdminSettings() {
  const { data, reload } = useFetch<{ licenceTypes: LicenceType[]; checklist: ChecklistItem[] }>("/api/admin/settings");
  const [types, setTypes] = useState<LicenceType[]>([]);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<ChecklistItem | null>(null);
  useEffect(() => {
    if (data) setTypes(data.licenceTypes);
  }, [data]);

  const saveTypes = async () => {
    setBusy(true);
    try {
      await api("/api/admin/settings/licence-types", { method: "PUT", body: { licenceTypes: types } });
      toast.success("Licence types saved");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const saveItem = async (item: ChecklistItem) => {
    setBusy(true);
    try {
      await api(`/api/admin/settings/checklist/${item.key}`, { method: "PUT", body: { isActive: item.isActive, label: item.label, labelHi: item.labelHi || null, description: item.description || null } });
      toast.success("Checklist rule saved");
      setEdit(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Regulatory settings" description="Configurable rules so changes in requirements do not need a code change." />
      <Alert variant="warning">These settings drive an informational checklist only. Wording must not imply government approval or certification.</Alert>
      {!data ? <Card><LoadingRows /></Card> : (
        <>
          <Card>
            <CardHeader><CardTitle>Licence types</CardTitle><CardDescription>Options pharmacies can choose when adding a licence.</CardDescription></CardHeader>
            <CardContent className="space-y-2">
              {types.map((t, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[140px_1fr_2fr_auto]">
                  <Input aria-label="Key" className="h-9 font-mono" value={t.key} onChange={(e) => setTypes(types.map((x, j) => (j === i ? { ...x, key: e.target.value.toUpperCase() } : x)))} />
                  <Input aria-label="Label" className="h-9" value={t.label} onChange={(e) => setTypes(types.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                  <Input aria-label="Description" className="h-9" value={t.description} onChange={(e) => setTypes(types.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
                  <Button variant="ghost" size="icon" aria-label="Remove type" onClick={() => setTypes(types.filter((_, j) => j !== i))}><Trash2 /></Button>
                </div>
              ))}
              <div className="flex justify-between pt-2">
                <Button variant="outline" size="sm" onClick={() => setTypes([...types, { key: "", label: "", description: "" }])}><Plus /> Add type</Button>
                <Button size="sm" onClick={saveTypes} loading={busy}><Save /> Save licence types</Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Disclosure readiness checklist</CardTitle><CardDescription>Turn rules on or off and edit their wording. Evaluation logic per key is built into the app.</CardDescription></CardHeader>
            <ul className="divide-y">
              {data.checklist.map((c) => (
                <li key={c.id} className="flex items-center gap-4 px-6 py-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{c.label} {!c.isActive && <Badge variant="muted">Off</Badge>}</p>
                    <p className="font-mono text-xs text-muted-foreground">{c.key} · {c.appliesTo.length ? c.appliesTo.join(", ") : "all types"}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setEdit({ ...c })}>Edit</Button>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title="Edit checklist rule" footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={() => edit && saveItem(edit)} loading={busy}>Save</Button></>}>
        {edit && (
          <div className="space-y-3">
            <Switch checked={edit.isActive} onChange={(v) => setEdit({ ...edit, isActive: v })} label="Active" />
            <Field label="Label" htmlFor="c-label"><Input id="c-label" className="h-10" value={edit.label} onChange={(e) => setEdit({ ...edit, label: e.target.value })} /></Field>
            <Field label="Label (Hindi)" htmlFor="c-hi"><Input id="c-hi" lang="hi" className="h-10" value={edit.labelHi ?? ""} onChange={(e) => setEdit({ ...edit, labelHi: e.target.value })} /></Field>
            <Field label="Description" htmlFor="c-desc"><Textarea id="c-desc" rows={2} value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
          </div>
        )}
      </Dialog>
    </div>
  );
}
