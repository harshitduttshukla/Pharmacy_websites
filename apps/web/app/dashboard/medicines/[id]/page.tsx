"use client";

import { formatIST } from "@pharmasetu/shared";
import { ArrowLeft, ImagePlus, PackagePlus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { MedicineForm } from "@/components/dashboard/medicine-form";
import { Pagination } from "@/components/dashboard/pagination";
import { useSession } from "@/components/dashboard/session";
import { StockDialog } from "@/components/dashboard/stock-dialog";
import { AvailabilityPill } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, ConfirmDialog, Dialog, Field, Input, PageHeader, Skeleton, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { TXN_LABELS, type InventoryTxn, type MedicineDto, type Page } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function MedicineDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, can } = useSession();
  const { data: m, error, reload, setData } = useFetch<MedicineDto>(t(`/medicines/${id}`));
  const [txPage, setTxPage] = useState(1);
  const { data: txns, reload: reloadTx } = useFetch<Page<InventoryTxn>>(`${t("/inventory/transactions")}?medicineId=${id}&page=${txPage}&pageSize=10`);
  const [stockOpen, setStockOpen] = useState(false);
  const writable = can("medicines.write");

  if (error) return <Alert variant="danger" title="Could not load medicine">{error}</Alert>;
  if (!m) return <div className="space-y-4"><Skeleton className="h-8 w-72" /><Skeleton className="h-96" /></div>;

  const refreshAll = () => {
    reload();
    reloadTx();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/dashboard/medicines" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Medicines</Link>
      <PageHeader
        title={m.brandName}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{m.sku}</span>
            <AvailabilityPill value={m.availability} />
            <span>Stock: <strong className="tabular-nums">{m.stockQuantity}</strong></span>
            {m.archivedAt && <Badge variant="outline">Archived {formatIST(m.archivedAt, "date")}</Badge>}
          </span>
        }
        actions={writable && <Button variant="outline" onClick={() => setStockOpen(true)}><PackagePlus /> Adjust stock</Button>}
      />
      <StockDialog m={m} open={stockOpen} onOpenChange={setStockOpen} onDone={refreshAll} />

      {writable ? (
        <>
          <ImageCard m={m} onChange={(imageUrl) => setData({ ...m, imageUrl })} />
          <MedicineForm medicine={m} onSaved={(saved) => { setData(saved); reloadTx(); }} />
          <BatchesCard m={m} onChange={refreshAll} />
        </>
      ) : (
        <Card><CardContent className="grid gap-3 pt-6 text-sm sm:grid-cols-2">
          {[["Generic", m.genericName], ["Manufacturer", m.manufacturer], ["Category", m.category?.name], ["Strength", m.strength], ["Form", m.dosageForm], ["Pack", m.packSize], ["MRP", `₹${m.mrp}`]].map(([k, v]) => (
            <div key={k}><p className="text-muted-foreground">{k}</p><p className="font-medium">{v ?? "—"}</p></div>
          ))}
        </CardContent></Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Inventory history</CardTitle>
          <CardDescription>Every stock change with who made it and why.</CardDescription>
        </CardHeader>
        <Table>
          <THead><tr><TH>When</TH><TH>Type</TH><TH className="text-right">Before</TH><TH className="text-right">After</TH><TH className="text-right">Change</TH><TH>By</TH><TH>Note</TH></tr></THead>
          <TBody>
            {txns?.items.map((x) => (
              <TR key={x.id}>
                <TD className="whitespace-nowrap text-xs">{formatIST(x.createdAt)}</TD>
                <TD><Badge variant="outline">{TXN_LABELS[x.type]}</Badge></TD>
                <TD className="text-right tabular-nums">{x.quantityBefore}</TD>
                <TD className="text-right tabular-nums">{x.quantityAfter}</TD>
                <TD className={cn("text-right tabular-nums font-medium", x.change > 0 ? "text-success-fg" : x.change < 0 ? "text-danger-fg" : "")}>{x.change > 0 ? `+${x.change}` : x.change}</TD>
                <TD>{x.userName ?? "System"}</TD>
                <TD className="max-w-60 truncate text-muted-foreground">{x.note ?? "—"}</TD>
              </TR>
            ))}
            {txns && txns.items.length === 0 && <tr><TD colSpan={7} className="py-6 text-center text-muted-foreground">No stock changes recorded.</TD></tr>}
          </TBody>
        </Table>
        {txns && txns.total > 10 && <Pagination page={txns.page} totalPages={txns.totalPages} total={txns.total} pageSize={10} onPage={setTxPage} />}
      </Card>
    </div>
  );
}

function ImageCard({ m, onChange }: { m: MedicineDto; onChange: (url: string) => void }) {
  const { t } = useSession();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upload = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    setBusy(true);
    try {
      const r = await api<{ imageUrl: string }>(t(`/medicines/${m.id}/image`), { form });
      onChange(r.imageUrl);
      toast.success("Product image updated");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };
  return (
    <Card className="flex items-center gap-4 p-4">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted">
        {m.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.imageUrl} alt={m.brandName} className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-6 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 text-sm">
        <p className="font-medium">Product image (optional)</p>
        <p className="text-muted-foreground">Upload only photos you own. PNG, JPG or WebP, up to 2 MB.</p>
      </div>
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      <Button variant="outline" loading={busy} onClick={() => ref.current?.click()}>Upload</Button>
    </Card>
  );
}

function BatchesCard({ m, onChange }: { m: MedicineDto; onChange: () => void }) {
  const { t } = useSession();
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState<string | null>(null);
  const [form, setForm] = useState({ batchNumber: "", expiryDate: "", quantity: "0", purchasePrice: "", supplierName: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const add = async () => {
    setBusy(true);
    setErr(null);
    try {
      await api(t(`/medicines/${m.id}/batches`), { body: { ...form, quantity: Number(form.quantity), expiryDate: form.expiryDate || null, purchasePrice: form.purchasePrice || null, supplierName: form.supplierName || null } });
      toast.success("Batch added");
      setOpen(false);
      setForm({ batchNumber: "", expiryDate: "", quantity: "0", purchasePrice: "", supplierName: "" });
      onChange();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!del) return;
    setBusy(true);
    try {
      await api(t(`/medicines/${m.id}/batches/${del}`), { method: "DELETE" });
      toast.success("Batch removed");
      setDel(null);
      onChange();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Batches &amp; expiry</CardTitle>
          <CardDescription>Internal tracking for expiry alerts. Batch details are never published.</CardDescription>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}><Plus /> Add batch</Button>
      </CardHeader>
      <Table>
        <THead><tr><TH>Batch</TH><TH>Expiry</TH><TH className="text-right">Qty</TH><TH className="text-right">Purchase ₹</TH><TH>Supplier</TH><TH /></tr></THead>
        <TBody>
          {m.batches.map((b) => {
            const expired = b.expiryDate && new Date(b.expiryDate) < new Date();
            return (
              <TR key={b.id}>
                <TD className="font-mono text-xs">{b.batchNumber}</TD>
                <TD className={cn(expired && "font-semibold text-danger-fg")}>{b.expiryDate ? formatIST(b.expiryDate, "date") : "—"}{expired ? " (expired)" : ""}</TD>
                <TD className="text-right tabular-nums">{b.quantity}</TD>
                <TD className="text-right tabular-nums">{b.purchasePrice ?? "—"}</TD>
                <TD>{b.supplierName ?? "—"}</TD>
                <TD className="text-right"><Button variant="ghost" size="icon" aria-label={`Remove batch ${b.batchNumber}`} onClick={() => setDel(b.id)}><Trash2 /></Button></TD>
              </TR>
            );
          })}
          {m.batches.length === 0 && <tr><TD colSpan={6} className="py-6 text-center text-muted-foreground">No batches recorded.</TD></tr>}
        </TBody>
      </Table>
      <Dialog open={open} onOpenChange={setOpen} title="Add batch" footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button loading={busy} disabled={!form.batchNumber.trim()} onClick={add}>Add batch</Button></>}>
        {err && <Alert variant="danger" className="mb-3">{err}</Alert>}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Batch number" htmlFor="b-no" required><Input id="b-no" className="h-10" value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} /></Field>
          <Field label="Expiry date" htmlFor="b-exp"><Input id="b-exp" className="h-10" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></Field>
          <Field label="Quantity in batch" htmlFor="b-qty"><Input id="b-qty" className="h-10" type="number" min={0} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></Field>
          <Field label="Purchase price (₹)" htmlFor="b-pp"><Input id="b-pp" className="h-10" inputMode="decimal" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })} /></Field>
          <Field label="Supplier" htmlFor="b-sup" className="sm:col-span-2"><Input id="b-sup" className="h-10" value={form.supplierName} onChange={(e) => setForm({ ...form, supplierName: e.target.value })} /></Field>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Adding a batch does not change total stock. Use “Adjust stock” for that.</p>
      </Dialog>
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} title="Remove this batch?" description="The batch record is deleted. Total stock is unchanged." confirmLabel="Remove" destructive loading={busy} onConfirm={remove} />
    </Card>
  );
}
