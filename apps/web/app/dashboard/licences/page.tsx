"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { formatIST, licenceSchema } from "@pharmasetu/shared";
import { Download, FileBadge2, Lock, Paperclip, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, Checkbox, ConfirmDialog, Dialog, EmptyState, Field, Input, PageHeader, Select, Textarea } from "@/components/ui";
import { api, ApiError, download, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Licence {
  id: string;
  licenceType: string;
  licenceNumber: string;
  holderName: string;
  issuingAuthority: string | null;
  issueDate: string | null;
  validUntil: string | null;
  premisesAddress: string;
  isPublic: boolean;
  hasDocument: boolean;
  documentName: string | null;
}
type LicenceType = { key: string; label: string; description: string };
type FormIn = z.input<typeof licenceSchema>;
type FormOut = z.output<typeof licenceSchema>;

export default function LicencesPage() {
  const { t, can } = useSession();
  const { data, reload } = useFetch<{ items: Licence[]; licenceTypes: LicenceType[] }>(t("/licences"));
  const [editing, setEditing] = useState<Licence | "new" | null>(null);
  const [del, setDel] = useState<Licence | null>(null);
  const [busy, setBusy] = useState(false);
  const manage = can("profile.manage");
  const typeLabel = (k: string) => data?.licenceTypes.find((x) => x.key === k)?.label ?? k;

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(t(`/licences/${del.id}`), { method: "DELETE" });
      toast.success("Licence removed");
      setDel(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Drug licences"
        description="Licence details marked public are displayed on your website. Uploaded scans stay private."
        actions={manage && <Button onClick={() => setEditing("new")} data-testid="add-licence"><Plus /> Add licence</Button>}
      />
      <Alert variant="info" className="mb-4">Enter details exactly as printed on your licence. PharmaSetu displays what you enter; it does not verify licences with any authority.</Alert>
      {!data ? <Card><LoadingRows /></Card> : data.items.length === 0 ? (
        <EmptyState icon={<FileBadge2 />} title="No licences added" description="Retail pharmacies usually display Form 20 and Form 21 (or 20B/21B) licence details." action={manage && <Button onClick={() => setEditing("new")}><Plus /> Add licence</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((l) => {
            const expired = l.validUntil && new Date(l.validUntil) < new Date();
            const soon = l.validUntil && !expired && new Date(l.validUntil).getTime() - Date.now() < 60 * 86_400_000;
            return (
              <Card key={l.id} className="space-y-3 p-5" data-testid="licence-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-primary">{typeLabel(l.licenceType)}</p>
                    <p className="font-mono text-lg font-semibold">{l.licenceNumber}</p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    {l.isPublic ? <Badge variant="success">Public</Badge> : <Badge variant="muted">Private</Badge>}
                    {expired && <Badge variant="danger">Expired</Badge>}
                    {soon && <Badge variant="warning">Expires soon</Badge>}
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <div><dt className="text-muted-foreground">Holder</dt><dd>{l.holderName}</dd></div>
                  <div><dt className="text-muted-foreground">Authority</dt><dd>{l.issuingAuthority ?? "—"}</dd></div>
                  <div><dt className="text-muted-foreground">Issued</dt><dd>{l.issueDate ? formatIST(l.issueDate, "date") : "—"}</dd></div>
                  <div><dt className="text-muted-foreground">Valid until</dt><dd>{l.validUntil ? formatIST(l.validUntil, "date") : "—"}</dd></div>
                  <div className="col-span-2"><dt className="text-muted-foreground">Premises</dt><dd>{l.premisesAddress}</dd></div>
                </dl>
                <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><Lock className="size-3" />{l.hasDocument ? `Scan: ${l.documentName}` : "No scan attached"}</span>
                  <span className="flex-1" />
                  {manage && l.hasDocument && <Button size="sm" variant="ghost" onClick={() => download(t(`/licences/${l.id}/document`), l.documentName ?? "licence").catch((e) => toast.error(errorMessage(e)))}><Download /> Scan</Button>}
                  {manage && <DocUpload licence={l} onDone={reload} />}
                  {manage && <Button size="sm" variant="ghost" onClick={() => setEditing(l)} aria-label={`Edit licence ${l.licenceNumber}`}><Pencil /></Button>}
                  {manage && <Button size="sm" variant="ghost" onClick={() => setDel(l)} aria-label={`Delete licence ${l.licenceNumber}`}><Trash2 /></Button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {editing && data && <LicenceDialog licence={editing === "new" ? null : editing} types={data.licenceTypes} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title="Remove licence?" description={`Licence ${del?.licenceNumber} and its private scan will be deleted and removed from your website.`} confirmLabel="Remove" destructive loading={busy} onConfirm={remove} />
    </div>
  );
}

function DocUpload({ licence, onDone }: { licence: Licence; onDone: () => void }) {
  const { t } = useSession();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (f: File) => {
    const form = new FormData();
    form.append("file", f);
    setBusy(true);
    try {
      await api(t(`/licences/${licence.id}/document`), { form });
      toast.success("Scan uploaded (private)");
      onDone();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };
  return (
    <>
      <input ref={ref} type="file" accept="application/pdf,image/png,image/jpeg" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      <Button size="sm" variant="ghost" loading={busy} onClick={() => ref.current?.click()}><Paperclip /> {licence.hasDocument ? "Replace" : "Attach"}</Button>
    </>
  );
}

function LicenceDialog({ licence, types, onClose, onSaved }: { licence: Licence | null; types: LicenceType[]; onClose: () => void; onSaved: () => void }) {
  const { t } = useSession();
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState, setError, reset, watch } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(licenceSchema),
    defaultValues: { licenceType: types[0]?.key ?? "FORM_20", licenceNumber: "", holderName: "", issuingAuthority: "", issueDate: "", validUntil: "", premisesAddress: "", isPublic: true },
  });
  useEffect(() => {
    if (licence) reset({ ...licence, issuingAuthority: licence.issuingAuthority ?? "", issueDate: licence.issueDate ?? "", validUntil: licence.validUntil ?? "" });
  }, [licence, reset]);
  const e = formState.errors;
  const typeKey = watch("licenceType");

  const submit = async (v: FormOut) => {
    setErr(null);
    try {
      if (licence) await api(t(`/licences/${licence.id}`), { method: "PUT", body: v });
      else await api(t("/licences"), { body: v });
      toast.success(licence ? "Licence updated" : "Licence added");
      onSaved();
    } catch (x) {
      if (x instanceof ApiError) for (const [k, m] of Object.entries(x.fieldErrors ?? {})) setError(k as keyof FormIn, { message: String(Array.isArray(m) ? m[0] : m) });
      setErr(errorMessage(x));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={licence ? "Edit licence" : "Add licence"} size="lg" footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" form="licence-form" loading={formState.isSubmitting} data-testid="save-licence">Save</Button></>}>
      <form id="licence-form" onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        {err && <Alert variant="danger" className="sm:col-span-2">{err}</Alert>}
        <Field label="Licence type" htmlFor="l-type" required error={e.licenceType?.message} hint={types.find((x) => x.key === typeKey)?.description}>
          <Select id="l-type" className="h-10" {...register("licenceType")}>{types.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</Select>
        </Field>
        <Field label="Licence number" htmlFor="l-no" required error={e.licenceNumber?.message}><Input id="l-no" className="h-10" {...register("licenceNumber")} /></Field>
        <Field label="Licence holder name" htmlFor="l-holder" required error={e.holderName?.message}><Input id="l-holder" className="h-10" {...register("holderName")} /></Field>
        <Field label="Issuing authority" htmlFor="l-auth" error={e.issuingAuthority?.message}><Input id="l-auth" className="h-10" placeholder="e.g. Licensing Authority, District" {...register("issuingAuthority")} /></Field>
        <Field label="Issue date" htmlFor="l-issue" error={e.issueDate?.message}><Input id="l-issue" type="date" className="h-10" {...register("issueDate")} /></Field>
        <Field label="Valid until" htmlFor="l-valid" error={e.validUntil?.message}><Input id="l-valid" type="date" className="h-10" {...register("validUntil")} /></Field>
        <Field label="Premises address (as on licence)" htmlFor="l-addr" required error={e.premisesAddress?.message} className="sm:col-span-2"><Textarea id="l-addr" rows={2} {...register("premisesAddress")} /></Field>
        <Checkbox className="sm:col-span-2" label="Show this licence on the public website" {...register("isPublic")} />
      </form>
    </Dialog>
  );
}
