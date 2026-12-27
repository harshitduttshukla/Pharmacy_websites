"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { formatIST, pharmacistSchema } from "@pharmasetu/shared";
import { Camera, Pencil, Plus, ShieldCheck, ShieldOff, Trash2, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, Checkbox, ConfirmDialog, Dialog, EmptyState, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Pharmacist {
  id: string;
  fullName: string;
  registrationNumber: string;
  stateCouncil: string;
  qualification: string | null;
  isAppointed: boolean;
  isPublic: boolean;
  photoUrl: string | null;
  photoConsentAt: string | null;
  photoConsentNote: string | null;
  photoConsentRecordedBy: string | null;
}
type FormIn = z.input<typeof pharmacistSchema>;
type FormOut = z.output<typeof pharmacistSchema>;

export default function PharmacistsPage() {
  const { t, can } = useSession();
  const { data, reload } = useFetch<{ items: Pharmacist[] }>(t("/pharmacists"));
  const [editing, setEditing] = useState<Pharmacist | "new" | null>(null);
  const [consentFor, setConsentFor] = useState<Pharmacist | null>(null);
  const [del, setDel] = useState<Pharmacist | null>(null);
  const [busy, setBusy] = useState(false);
  const manage = can("profile.manage");

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(t(`/pharmacists/${del.id}`), { method: "DELETE" });
      toast.success("Pharmacist removed");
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
      <PageHeader title="Pharmacists" description="Registered pharmacist details shown on your website." actions={manage && <Button onClick={() => setEditing("new")}><Plus /> Add pharmacist</Button>} />
      <Alert variant="info" className="mb-4">A pharmacist’s photo is published only after you record their authorisation. Never upload identity documents, Aadhaar, PAN, personal phone numbers or home addresses.</Alert>
      {!data ? <Card><LoadingRows /></Card> : data.items.length === 0 ? (
        <EmptyState icon={<UserRound />} title="No pharmacists added" description="Add the registered pharmacist(s) on duty at your counter." action={manage && <Button onClick={() => setEditing("new")}><Plus /> Add pharmacist</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((p) => (
            <Card key={p.id} className="flex gap-4 p-5" data-testid="pharmacist-card">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-full border bg-muted">
                {p.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.photoUrl} alt={`Photo of ${p.fullName}`} className="size-full object-cover" />
                ) : <UserRound className="m-auto mt-5 size-10 text-muted-foreground" />}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="font-semibold">{p.fullName}</p>
                  {p.isAppointed && <Badge variant="navy">Appointed</Badge>}
                  {p.isPublic ? <Badge variant="success">Public</Badge> : <Badge variant="muted">Private</Badge>}
                </div>
                <p className="text-sm">Reg. no. <span className="font-mono">{p.registrationNumber}</span></p>
                <p className="text-xs text-muted-foreground">{p.stateCouncil}{p.qualification ? ` · ${p.qualification}` : ""}</p>
                {p.photoUrl && (
                  <p className="flex items-center gap-1 text-xs">
                    {p.photoConsentAt ? (
                      <><ShieldCheck className="size-3.5 text-success-fg" /> Photo authorised {formatIST(p.photoConsentAt, "date")}{p.photoConsentRecordedBy ? ` by ${p.photoConsentRecordedBy}` : ""}</>
                    ) : (
                      <><ShieldOff className="size-3.5 text-warning-fg" /> Photo not published — authorisation not recorded</>
                    )}
                  </p>
                )}
                {manage && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    <PhotoUpload p={p} onDone={reload} />
                    {p.photoUrl && <Button size="sm" variant="ghost" onClick={() => setConsentFor(p)}>{p.photoConsentAt ? "Withdraw authorisation" : "Record authorisation"}</Button>}
                    <Button size="sm" variant="ghost" onClick={() => setEditing(p)} aria-label={`Edit ${p.fullName}`}><Pencil /></Button>
                    <Button size="sm" variant="ghost" onClick={() => setDel(p)} aria-label={`Remove ${p.fullName}`}><Trash2 /></Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
      {editing && <PharmacistDialog p={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {consentFor && <ConsentDialog p={consentFor} onClose={() => setConsentFor(null)} onSaved={() => { setConsentFor(null); reload(); }} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title={`Remove ${del?.fullName}?`} description="Their details and photo will be removed from your website." confirmLabel="Remove" destructive loading={busy} onConfirm={remove} />
    </div>
  );
}

function PhotoUpload({ p, onDone }: { p: Pharmacist; onDone: () => void }) {
  const { t } = useSession();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (f: File) => {
    const form = new FormData();
    form.append("file", f);
    setBusy(true);
    try {
      await api(t(`/pharmacists/${p.id}/photo`), { form });
      toast.success("Photo uploaded", { description: "Record the pharmacist’s authorisation to publish it." });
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
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      <Button size="sm" variant="outline" loading={busy} onClick={() => ref.current?.click()}><Camera /> {p.photoUrl ? "Replace photo" : "Upload photo"}</Button>
    </>
  );
}

function ConsentDialog({ p, onClose, onSaved }: { p: Pharmacist; onClose: () => void; onSaved: () => void }) {
  const { t } = useSession();
  const give = !p.photoConsentAt;
  const [note, setNote] = useState("");
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await api(t(`/pharmacists/${p.id}/photo-consent`), { body: { consentGiven: give, note: note || undefined } });
      toast.success(give ? "Authorisation recorded — photo will be shown publicly" : "Authorisation withdrawn — photo hidden");
      onSaved();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={give ? "Record photo publication authorisation" : "Withdraw photo authorisation"} size="sm" footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save} loading={busy} disabled={give && !ack}>{give ? "Record authorisation" : "Withdraw"}</Button></>}>
      <div className="space-y-3 text-sm">
        <Field label="Note (optional)" htmlFor="consent-note" hint="e.g. Written consent kept at the store"><Textarea id="consent-note" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        {give && <Checkbox checked={ack} onChange={(e) => setAck(e.target.checked)} label={`${p.fullName} has authorised publication of this photo on the pharmacy website.`} />}
      </div>
    </Dialog>
  );
}

function PharmacistDialog({ p, onClose, onSaved }: { p: Pharmacist | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useSession();
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState, reset, setError } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(pharmacistSchema),
    defaultValues: { fullName: "", registrationNumber: "", stateCouncil: "Uttar Pradesh State Pharmacy Council", qualification: "", isAppointed: true, isPublic: true },
  });
  useEffect(() => {
    if (p) reset({ fullName: p.fullName, registrationNumber: p.registrationNumber, stateCouncil: p.stateCouncil, qualification: p.qualification ?? "", isAppointed: p.isAppointed, isPublic: p.isPublic });
  }, [p, reset]);
  const e = formState.errors;
  const submit = async (v: FormOut) => {
    setErr(null);
    try {
      if (p) await api(t(`/pharmacists/${p.id}`), { method: "PUT", body: v });
      else await api(t("/pharmacists"), { body: v });
      toast.success(p ? "Pharmacist updated" : "Pharmacist added");
      onSaved();
    } catch (x) {
      if (x instanceof ApiError) for (const [k, m] of Object.entries(x.fieldErrors ?? {})) setError(k as keyof FormIn, { message: String(Array.isArray(m) ? m[0] : m) });
      setErr(errorMessage(x));
    }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={p ? "Edit pharmacist" : "Add pharmacist"} footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" form="pharm-form" loading={formState.isSubmitting}>Save</Button></>}>
      <form id="pharm-form" onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        {err && <Alert variant="danger">{err}</Alert>}
        <Field label="Full name" htmlFor="ph-name" required error={e.fullName?.message}><Input id="ph-name" className="h-10" {...register("fullName")} /></Field>
        <Field label="Pharmacist registration number" htmlFor="ph-reg" required error={e.registrationNumber?.message}><Input id="ph-reg" className="h-10" {...register("registrationNumber")} /></Field>
        <Field label="State pharmacy council" htmlFor="ph-council" required error={e.stateCouncil?.message}><Input id="ph-council" className="h-10" {...register("stateCouncil")} /></Field>
        <Field label="Qualification" htmlFor="ph-q" error={e.qualification?.message}><Input id="ph-q" className="h-10" placeholder="e.g. D.Pharm" {...register("qualification")} /></Field>
        <div className="flex flex-wrap gap-6 pt-1">
          <Checkbox label="Currently appointed at this pharmacy" {...register("isAppointed")} />
          <Checkbox label="Show on public website" {...register("isPublic")} />
        </div>
      </form>
    </Dialog>
  );
}
