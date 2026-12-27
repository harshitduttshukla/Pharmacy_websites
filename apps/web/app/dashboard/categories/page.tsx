"use client";

import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Button, Card, ConfirmDialog, Dialog, EmptyState, Field, Input, PageHeader, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import type { Category } from "@/lib/types";

export default function CategoriesPage() {
  const { t, can } = useSession();
  const { data, reload } = useFetch<{ items: Category[] }>(t("/categories"));
  const [edit, setEdit] = useState<Partial<Category> | null>(null);
  const [del, setDel] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const writable = can("medicines.write");

  const save = async () => {
    if (!edit) return;
    setBusy(true);
    setErrors({});
    try {
      const body = { name: edit.name ?? "", nameHi: edit.nameHi || null, sortOrder: Number(edit.sortOrder ?? 0) };
      if (edit.id) await api(t(`/categories/${edit.id}`), { method: "PUT", body });
      else await api(t("/categories"), { body });
      toast.success(edit.id ? "Category updated" : "Category created");
      setEdit(null);
      reload();
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) setErrors(Object.fromEntries(Object.entries(e.fieldErrors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : String(v)])));
      if (e instanceof ApiError && e.status === 409) setErrors({ name: "A category with this name already exists" });
      else toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(t(`/categories/${del.id}`), { method: "DELETE" });
      toast.success("Category deleted");
      setDel(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Categories" description="Group medicines for filtering on your public catalogue." actions={writable && <Button onClick={() => { setErrors({}); setEdit({ name: "", nameHi: "", sortOrder: 0 }); }}><Plus /> New category</Button>} />
      <Card>
        {!data ? <LoadingRows /> : data.items.length === 0 ? (
          <div className="p-6"><EmptyState icon={<FolderTree />} title="No categories yet" description="Categories are also created automatically during Excel import." /></div>
        ) : (
          <Table>
            <THead><tr><TH>Name</TH><TH>Hindi name</TH><TH className="text-right">Medicines</TH><TH className="text-right">Order</TH>{writable && <TH />}</tr></THead>
            <TBody>
              {data.items.map((c) => (
                <TR key={c.id}>
                  <TD className="font-medium"><Link href={`/dashboard/medicines?categoryId=${c.id}`} className="hover:underline">{c.name}</Link></TD>
                  <TD lang="hi">{c.nameHi ?? <span className="text-muted-foreground">—</span>}</TD>
                  <TD className="text-right tabular-nums">{c.medicineCount}</TD>
                  <TD className="text-right tabular-nums text-muted-foreground">{c.sortOrder}</TD>
                  {writable && (
                    <TD className="text-right">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${c.name}`} onClick={() => { setErrors({}); setEdit(c); }}><Pencil /></Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${c.name}`} onClick={() => setDel(c)}><Trash2 /></Button>
                    </TD>
                  )}
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)} title={edit?.id ? "Edit category" : "New category"} size="sm" footer={<><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button><Button loading={busy} onClick={save}>Save</Button></>}>
        {edit && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
            <Field label="Name" htmlFor="c-name" required error={errors.name}><Input id="c-name" className="h-10" value={edit.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus /></Field>
            <Field label="Hindi name (optional)" htmlFor="c-hi" error={errors.nameHi}><Input id="c-hi" lang="hi" className="h-10" value={edit.nameHi ?? ""} onChange={(e) => setEdit({ ...edit, nameHi: e.target.value })} /></Field>
            <Field label="Sort order" htmlFor="c-sort" error={errors.sortOrder} hint="Lower numbers appear first"><Input id="c-sort" className="h-10" type="number" min={0} value={String(edit.sortOrder ?? 0)} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
          </form>
        )}
      </Dialog>
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title={`Delete “${del?.name}”?`} description={`${del?.medicineCount ?? 0} medicine(s) will become uncategorised. Medicines are not deleted.`} confirmLabel="Delete" destructive loading={busy} onConfirm={remove} />
    </div>
  );
}
