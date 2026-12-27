"use client";

import { formatINR, formatIST, type Availability, type Freshness, type PublicPublicationMeta } from "@pharmasetu/shared";
import { CheckCircle2, Eye, History, Lock, Minus, Plus, RefreshCw, Search, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Pagination } from "@/components/dashboard/pagination";
import { useSession } from "@/components/dashboard/session";
import { AvailabilityPill, dueText, FreshnessBadge, LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, Dialog, Field, Input, PageHeader, Table, TBody, TD, TH, THead, TR, Tabs, Textarea } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { cn } from "@/lib/utils";

type PubMeta = PublicPublicationMeta & { publishedByName: string | null; note: string | null };
interface PubList { freshness: Freshness; cycleDays: number; dueSoonDays: number; canPublish: boolean; items: PubMeta[] }
interface PreviewItem { sku: string; brandName: string; genericName: string | null; manufacturer: string | null; category: string | null; strength: string | null; packSize: string | null; prescriptionRequired: boolean; mrp: string | null; sellingPrice: string | null; ptr?: string | null; ptc?: string | null; stockQuantity?: number; availability: Availability }
interface PreviewRes {
  flags: { hospitalDisclosure: boolean; showStockQuantity: boolean };
  cycleDays: number;
  counts: { itemCount: number; inStockCount: number; lowStockCount: number; outOfStockCount: number };
  lastPublishedAt: string | null;
  diff: { added: string[]; removed: string[]; changed: { sku: string; brandName: string; changes: { field: string; from: string | number | null; to: string | number | null }[] }[]; unchangedCount: number };
  items: PreviewItem[];
}

const FIELD_LABEL: Record<string, string> = { availability: "Availability", mrp: "MRP", sellingPrice: "Selling price", ptr: "PTR", ptc: "PTC", stockQuantity: "Stock", brandName: "Name" };

export default function StockPublicationsPage() {
  const { t, can } = useSession();
  const list = useFetch<PubList>(t("/publications"));
  const [tab, setTab] = useState("prepare");
  const [viewing, setViewing] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Weekly stock publications" description="Your public website shows only the last confirmed publication. Each publication is a permanent, read-only snapshot." />

      {list.data && (
        <Card className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between" data-testid="publication-status">
          <div className="space-y-1">
            <FreshnessBadge f={list.data.freshness} />
            <p className="text-sm">
              Last published: <strong data-testid="last-published-at">{list.data.freshness.lastPublishedAt ? formatIST(list.data.freshness.lastPublishedAt) : "Never"}</strong>
            </p>
            <p className="text-sm text-muted-foreground">{dueText(list.data.freshness)} · cycle every {list.data.cycleDays} days</p>
          </div>
          {!list.data.canPublish && (
            <Alert variant="info" icon={<Lock />} className="md:max-w-sm">You can prepare and preview changes. Publishing requires the owner or a staff member with publish permission.</Alert>
          )}
        </Card>
      )}

      <Tabs value={tab} onChange={setTab} tabs={[{ value: "prepare", label: "Prepare update" }, { value: "history", label: `History${list.data ? ` (${list.data.items.length})` : ""}` }]} />

      {tab === "prepare" && (can("stock.prepare") ? <PrepareTab canPublish={!!list.data?.canPublish} onPublished={() => { list.reload(); }} /> : <Alert variant="warning">Your role cannot prepare stock publications.</Alert>)}

      {tab === "history" && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><History className="size-4" /> Publication history</CardTitle><CardDescription>Immutable snapshots — they cannot be edited or deleted.</CardDescription></CardHeader>
          {!list.data ? <LoadingRows /> : (
            <Table data-testid="publication-history">
              <THead><tr><TH>Published</TH><TH>By</TH><TH className="text-right">Items</TH><TH className="text-right">In stock</TH><TH className="text-right">Low</TH><TH className="text-right">Out</TH><TH>Mode</TH><TH>Note</TH><TH /></tr></THead>
              <TBody>
                {list.data.items.map((p, i) => (
                  <TR key={p.id}>
                    <TD className="whitespace-nowrap">{formatIST(p.publishedAt)} {i === 0 && <Badge variant="success" className="ml-1">Live</Badge>}</TD>
                    <TD>{p.publishedByName ?? "—"}</TD>
                    <TD className="text-right tabular-nums">{p.itemCount}</TD>
                    <TD className="text-right tabular-nums">{p.inStockCount}</TD>
                    <TD className="text-right tabular-nums">{p.lowStockCount}</TD>
                    <TD className="text-right tabular-nums">{p.outOfStockCount}</TD>
                    <TD className="text-xs">{p.hospitalDisclosure ? "Hospital (PTR/PTC)" : "Retail"}{p.showStockQuantity ? " · qty shown" : ""}</TD>
                    <TD className="max-w-48 truncate text-muted-foreground">{p.note ?? "—"}</TD>
                    <TD><Button size="sm" variant="ghost" onClick={() => setViewing(p.id)}><Eye /> View</Button></TD>
                  </TR>
                ))}
                {list.data.items.length === 0 && <tr><TD colSpan={9} className="py-6 text-center text-muted-foreground">No publications yet.</TD></tr>}
              </TBody>
            </Table>
          )}
        </Card>
      )}
      {viewing && <SnapshotDialog id={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function PrepareTab({ canPublish, onPublished }: { canPublish: boolean; onPublished: () => void }) {
  const { t } = useSession();
  const { data: pv, error, loading, reload } = useFetch<PreviewRes>(t("/publications/preview"));
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("changes");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (pv?.items ?? []).filter((i) => !s || [i.brandName, i.genericName, i.sku, i.manufacturer].some((x) => x?.toLowerCase().includes(s)));
  }, [pv, q]);
  const pageItems = filtered.slice((page - 1) * 50, page * 50);

  if (error) return <Alert variant="danger" title="Could not build preview">{error}</Alert>;
  if (!pv) return <LoadingRows />;

  const changeCount = pv.diff.added.length + pv.diff.removed.length + pv.diff.changed.length;

  const publish = async () => {
    setBusy(true);
    try {
      await api(t("/publications"), { body: { confirm: true, note: note || undefined } });
      toast.success("Stock update published", { description: "Your public website now shows this snapshot." });
      setConfirmOpen(false);
      setAck(false);
      setNote("");
      onPublished();
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Items to publish", pv.counts.itemCount], ["In stock", pv.counts.inStockCount], ["Low stock", pv.counts.lowStockCount], ["Out of stock", pv.counts.outOfStockCount]].map(([l, v]) => (
          <Card key={l as string} className="p-4"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{v}</p></Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Changes since last publication</CardTitle>
            <CardDescription>{pv.lastPublishedAt ? `Compared with the snapshot of ${formatIST(pv.lastPublishedAt)}` : "This will be your first publication."}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={reload} loading={loading}><RefreshCw /> Refresh</Button>
            <Button onClick={() => setConfirmOpen(true)} disabled={!canPublish || pv.counts.itemCount === 0} data-testid="open-publish" title={canPublish ? undefined : "You do not have publish permission"}>
              <Send /> Publish stock update
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2 text-sm">
            <Badge variant="success"><Plus className="size-3" />{pv.diff.added.length} added</Badge>
            <Badge variant="danger"><Minus className="size-3" />{pv.diff.removed.length} removed</Badge>
            <Badge variant="warning">{pv.diff.changed.length} changed</Badge>
            <Badge variant="muted">{pv.diff.unchangedCount} unchanged</Badge>
          </div>
          {pv.counts.itemCount === 0 && <Alert variant="warning" title="Nothing to publish">Mark at least one active medicine as public.</Alert>}
          {pv.lastPublishedAt && changeCount === 0 && <Alert variant="info" icon={<CheckCircle2 />}>No changes since the last publication. Re-publishing confirms the list is still accurate and resets the weekly freshness timer.</Alert>}

          <Tabs value={view} onChange={setView} tabs={[{ value: "changes", label: "Change summary" }, { value: "public", label: "Public preview" }]} />

          {view === "changes" ? (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-lg border lg:col-span-2">
                <p className="border-b px-3 py-2 text-sm font-medium">Changed items ({pv.diff.changed.length})</p>
                <div className="max-h-80 divide-y overflow-y-auto text-sm">
                  {pv.diff.changed.map((c) => (
                    <div key={c.sku} className="px-3 py-2">
                      <p className="font-medium">{c.brandName} <span className="font-mono text-xs text-muted-foreground">{c.sku}</span></p>
                      <ul className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                        {c.changes.map((d) => <li key={d.field}>{FIELD_LABEL[d.field] ?? d.field}: <span className="line-through">{String(d.from ?? "—").replace(/_/g, " ")}</span> → <strong className="text-foreground">{String(d.to ?? "—").replace(/_/g, " ")}</strong></li>)}
                      </ul>
                    </div>
                  ))}
                  {pv.diff.changed.length === 0 && <p className="px-3 py-4 text-muted-foreground">None</p>}
                </div>
              </div>
              <div className="space-y-4">
                {[["Added to public list", pv.diff.added, "text-success-fg"], ["Removed from public list", pv.diff.removed, "text-danger-fg"]].map(([title, arr, c]) => (
                  <div key={title as string} className="rounded-lg border">
                    <p className="border-b px-3 py-2 text-sm font-medium">{title as string} ({(arr as string[]).length})</p>
                    <ul className="max-h-36 overflow-y-auto px-3 py-2 text-sm">
                      {(arr as string[]).map((a) => <li key={a} className={c as string}>{a}</li>)}
                      {(arr as string[]).length === 0 && <li className="text-muted-foreground">None</li>}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border" data-testid="public-preview">
              <div className="flex items-center gap-2 border-b p-3">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="h-9 pl-9" placeholder="Search preview" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search preview" />
                </div>
                <p className="text-xs text-muted-foreground">Exactly the fields visitors will see</p>
              </div>
              <Table>
                <THead><tr><TH>Medicine</TH><TH>Manufacturer</TH><TH className="text-right">MRP</TH>{pv.flags.hospitalDisclosure && <><TH className="text-right">PTR</TH><TH className="text-right">PTC</TH></>}{pv.flags.showStockQuantity && <TH className="text-right">Qty</TH>}<TH>Availability</TH></tr></THead>
                <TBody>
                  {pageItems.map((i) => (
                    <TR key={i.sku}>
                      <TD><p className="font-medium">{i.brandName} {i.prescriptionRequired && <Badge variant="danger">Rx</Badge>}</p><p className="text-xs text-muted-foreground">{[i.genericName, i.strength, i.packSize].filter(Boolean).join(" · ")}</p></TD>
                      <TD className="text-muted-foreground">{i.manufacturer ?? "—"}</TD>
                      <TD className="text-right tabular-nums">{i.mrp ? formatINR(i.mrp) : "—"}</TD>
                      {pv.flags.hospitalDisclosure && <><TD className="text-right tabular-nums">{i.ptr ? formatINR(i.ptr) : "—"}</TD><TD className="text-right tabular-nums">{i.ptc ? formatINR(i.ptc) : "—"}</TD></>}
                      {pv.flags.showStockQuantity && <TD className="text-right tabular-nums">{i.stockQuantity}</TD>}
                      <TD><AvailabilityPill value={i.availability} /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              {filtered.length > 50 && <Pagination page={page} totalPages={Math.ceil(filtered.length / 50)} total={filtered.length} pageSize={50} onPage={setPage} />}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={confirmOpen}
        onOpenChange={(o) => { setConfirmOpen(o); if (!o) setAck(false); }}
        title="Confirm weekly stock publication"
        description="This creates a permanent snapshot and immediately replaces what visitors see on your public website."
        footer={<><Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={busy}>Cancel</Button><Button onClick={publish} disabled={!ack} loading={busy} data-testid="confirm-publish"><Send /> Publish now</Button></>}
      >
        <div className="space-y-4 text-sm">
          <ul className="grid grid-cols-2 gap-2 rounded-lg bg-muted/60 p-3">
            <li>Items: <strong>{pv.counts.itemCount}</strong></li>
            <li>Changes: <strong>{changeCount}</strong></li>
            <li>In stock: <strong>{pv.counts.inStockCount}</strong></li>
            <li>Out of stock: <strong>{pv.counts.outOfStockCount}</strong></li>
          </ul>
          <Field label="Note (optional, internal)" htmlFor="pub-note"><Textarea id="pub-note" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Weekly physical count" /></Field>
          <Checkbox checked={ack} onChange={(e) => setAck(e.target.checked)} data-testid="publish-ack" label="I have reviewed this list and confirm it reflects current stock to the best of my knowledge." />
        </div>
      </Dialog>
    </div>
  );
}

function SnapshotDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { t } = useSession();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const { data } = useFetch<{ publication: PubMeta; items: (PreviewItem & { category: string | null })[]; total: number; page: number; totalPages: number }>(`${t(`/publications/${id}`)}?page=${page}&pageSize=50${q ? `&q=${encodeURIComponent(q)}` : ""}`);
  const p = data?.publication;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title={p ? `Snapshot of ${formatIST(p.publishedAt)}` : "Snapshot"} description={p ? `${p.itemCount} items · published by ${p.publishedByName ?? "—"}${p.note ? ` · “${p.note}”` : ""}` : undefined} size="xl">
      <Input className="mb-3 h-9" placeholder="Search snapshot" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Search snapshot" />
      {!data ? <LoadingRows /> : (
        <div className="rounded-lg border">
          <Table>
            <THead><tr><TH>Medicine</TH><TH>SKU</TH><TH className="text-right">MRP</TH>{p?.hospitalDisclosure && <><TH className="text-right">PTR</TH><TH className="text-right">PTC</TH></>}<TH className="text-right">Qty</TH><TH>Availability</TH></tr></THead>
            <TBody>
              {data.items.map((i) => (
                <TR key={i.sku}>
                  <TD>{i.brandName}<p className="text-xs text-muted-foreground">{[i.genericName, i.strength].filter(Boolean).join(" · ")}</p></TD>
                  <TD className="font-mono text-xs">{i.sku}</TD>
                  <TD className="text-right tabular-nums">{i.mrp ? formatINR(i.mrp) : "—"}</TD>
                  {p?.hospitalDisclosure && <><TD className="text-right tabular-nums">{i.ptr ? formatINR(i.ptr) : "—"}</TD><TD className="text-right tabular-nums">{i.ptc ? formatINR(i.ptc) : "—"}</TD></>}
                  <TD className={cn("text-right tabular-nums")}>{i.stockQuantity}</TD>
                  <TD><AvailabilityPill value={i.availability} /></TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} pageSize={50} onPage={setPage} />
        </div>
      )}
    </Dialog>
  );
}
