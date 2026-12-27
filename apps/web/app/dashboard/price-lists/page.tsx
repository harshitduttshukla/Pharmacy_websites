"use client";

import { formatIST } from "@pharmasetu/shared";
import { ExternalLink, FileText, Pencil, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, ConfirmDialog, Dialog, EmptyState, Field, Input, PageHeader, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { formatBytes } from "@/lib/utils";

interface PriceList { id: string; title: string; manufacturer: string | null; effectiveDate: string | null; fileName: string; mimeType: string; sizeBytes: number; isPublic: boolean; fileUrl: string | null; createdAt: string }

export default function PriceListsPage() {
  const { t, can } = useSession();
  const { data, reload } = useFetch<{ items: PriceList[] }>(t("/price-lists"));
  const manage = can("pricelists.manage");
  const fileRef = useRef<HTMLInputElement>(null);
  const [meta, setMeta] = useState({ title: "", manufacturer: "", effectiveDate: "", isPublic: true });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [edit, setEdit] = useState<PriceList | null>(null);
  const [del, setDel] = useState<PriceList | null>(null);

  const upload = async () => {
    if (!file) return setErr("Choose a file to upload");
    if (meta.title.trim().length < 2) return setErr("Enter a title");
    const form = new FormData();
    form.append("file", file);
    form.append("title", meta.title);
    if (meta.manufacturer) form.append("manufacturer", meta.manufacturer);
    if (meta.effectiveDate) form.append("effectiveDate", meta.effectiveDate);
    form.append("isPublic", String(meta.isPublic));
    setBusy(true);
    setErr(null);
    try {
      await api(t("/price-lists"), { form });
      toast.success("Price list uploaded");
      setMeta({ title: "", manufacturer: "", effectiveDate: "", isPublic: true });
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      reload();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async () => {
    if (!edit) return;
    setBusy(true);
    try {
      await api(t(`/price-lists/${edit.id}`), { method: "PUT", body: { title: edit.title, manufacturer: edit.manufacturer || null, effectiveDate: edit.effectiveDate || null, isPublic: edit.isPublic } });
      toast.success("Price list updated");
      setEdit(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(t(`/price-lists/${del.id}`), { method: "DELETE" });
      toast.success("Price list removed");
      setDel(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Manufacturer price lists" description="Upload price lists you are permitted to share. Public lists appear on your website’s Price List page." />
      {manage ? (
        <Card>
          <CardHeader><CardTitle>Upload a price list</CardTitle><CardDescription>PDF, PNG, JPG or XLSX. Files marked public are downloadable by anyone.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {err && <Alert variant="danger" className="sm:col-span-2">{err}</Alert>}
            <Field label="Title" htmlFor="pl-title" required><Input id="pl-title" className="h-10" value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} placeholder="e.g. Price list — January 2027" /></Field>
            <Field label="Manufacturer" htmlFor="pl-mfr"><Input id="pl-mfr" className="h-10" value={meta.manufacturer} onChange={(e) => setMeta({ ...meta, manufacturer: e.target.value })} /></Field>
            <Field label="Effective date" htmlFor="pl-date"><Input id="pl-date" type="date" className="h-10" value={meta.effectiveDate} onChange={(e) => setMeta({ ...meta, effectiveDate: e.target.value })} /></Field>
            <Field label="File" htmlFor="pl-file" required hint={file ? `${file.name} · ${formatBytes(file.size)}` : undefined}>
              <Input id="pl-file" ref={fileRef} type="file" className="h-10 py-1.5" accept=".pdf,.png,.jpg,.jpeg,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </Field>
            <Checkbox label="Show on public website" checked={meta.isPublic} onChange={(e) => setMeta({ ...meta, isPublic: e.target.checked })} />
            <div className="flex justify-end sm:col-span-1"><Button onClick={upload} loading={busy}><Upload /> Upload</Button></div>
          </CardContent>
        </Card>
      ) : (
        <Alert variant="info">Uploading price lists requires the owner or a staff member with price-list permission.</Alert>
      )}

      <Card>
        {!data ? <LoadingRows /> : data.items.length === 0 ? <div className="p-6"><EmptyState icon={<FileText />} title="No price lists yet" /></div> : (
          <Table>
            <THead><tr><TH>Title</TH><TH>Manufacturer</TH><TH>Effective</TH><TH>File</TH><TH>Visibility</TH><TH>Uploaded</TH><TH /></tr></THead>
            <TBody>
              {data.items.map((d) => (
                <TR key={d.id}>
                  <TD className="font-medium">{d.title}</TD>
                  <TD>{d.manufacturer ?? "—"}</TD>
                  <TD>{d.effectiveDate ? formatIST(d.effectiveDate, "date") : "—"}</TD>
                  <TD className="text-xs">{d.fileUrl ? <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">{d.fileName}<ExternalLink className="size-3" /></a> : d.fileName} <span className="text-muted-foreground">({formatBytes(d.sizeBytes)})</span></TD>
                  <TD>{d.isPublic ? <Badge variant="success">Public</Badge> : <Badge variant="muted">Hidden</Badge>}</TD>
                  <TD className="text-xs">{formatIST(d.createdAt, "date")}</TD>
                  <TD className="whitespace-nowrap text-right">
                    {manage && <><Button size="icon" variant="ghost" aria-label={`Edit ${d.title}`} onClick={() => setEdit(d)}><Pencil /></Button><Button size="icon" variant="ghost" aria-label={`Delete ${d.title}`} onClick={() => setDel(d)}><Trash2 /></Button></>}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title="Edit price list" size="sm" footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={saveEdit} loading={busy}>Save</Button></>}>
        {edit && (
          <div className="space-y-3">
            <Field label="Title" htmlFor="e-title"><Input id="e-title" className="h-10" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
            <Field label="Manufacturer" htmlFor="e-mfr"><Input id="e-mfr" className="h-10" value={edit.manufacturer ?? ""} onChange={(e) => setEdit({ ...edit, manufacturer: e.target.value })} /></Field>
            <Field label="Effective date" htmlFor="e-date"><Input id="e-date" type="date" className="h-10" value={edit.effectiveDate ?? ""} onChange={(e) => setEdit({ ...edit, effectiveDate: e.target.value })} /></Field>
            <Checkbox label="Show on public website" checked={edit.isPublic} onChange={(e) => setEdit({ ...edit, isPublic: e.target.checked })} />
          </div>
        )}
      </Dialog>
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title={`Delete “${del?.title}”?`} description="The file will be removed from your website." confirmLabel="Delete" destructive loading={busy} onConfirm={remove} />
    </div>
  );
}
