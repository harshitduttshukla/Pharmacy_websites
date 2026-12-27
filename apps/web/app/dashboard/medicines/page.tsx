"use client";

import { AVAILABILITY, AVAILABILITY_LABELS, formatINR, ITEM_KIND_LABELS, ITEM_KINDS, formatIST } from "@pharmasetu/shared";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef, type RowSelectionState } from "@tanstack/react-table";
import { Archive, ArrowDown, ArrowUp, ArrowUpDown, Download, Eye, EyeOff, FolderInput, MoreHorizontal, PackagePlus, Pill, Plus, RotateCcw, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Pagination } from "@/components/dashboard/pagination";
import { useSession } from "@/components/dashboard/session";
import { AvailabilityPill, LoadingRows } from "@/components/dashboard/widgets";
import { StockDialog } from "@/components/dashboard/stock-dialog";
import { Alert, Badge, Button, buttonVariants, Card, Checkbox, ConfirmDialog, Dialog, EmptyState, Field, Input, PageHeader, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, download, errorMessage } from "@/lib/api";
import { useDebounced, useFetch } from "@/lib/hooks";
import type { Category, MedicineDto, Page } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortKey = "brandName" | "genericName" | "manufacturer" | "stockQuantity" | "mrp" | "updatedAt" | "sku";

export default function MedicinesPage() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <MedicinesInner />
    </Suspense>
  );
}

function MedicinesInner() {
  const { t, can } = useSession();
  const router = useRouter();
  const sp = useSearchParams();

  const [q, setQ] = useState(sp.get("q") ?? "");
  const dq = useDebounced(q, 300);
  const [filters, setFilters] = useState({
    categoryId: sp.get("categoryId") ?? "",
    availability: sp.get("availability") ?? "",
    kind: sp.get("kind") ?? "",
    rx: sp.get("rx") ?? "",
    manufacturer: sp.get("manufacturer") ?? "",
    status: sp.get("status") ?? "active",
    expiring: sp.get("expiring") ?? "",
  });
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "brandName", dir: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selection, setSelection] = useState<RowSelectionState>({});

  useEffect(() => setPage(1), [dq, filters, pageSize]);
  useEffect(() => setSelection({}), [dq, filters, page, pageSize, sort]);

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (dq) p.set("q", dq);
    for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v);
    p.set("sort", sort.key);
    p.set("dir", sort.dir);
    p.set("page", String(page));
    p.set("pageSize", String(pageSize));
    return p.toString();
  }, [dq, filters, sort, page, pageSize]);

  // keep filters shareable in the URL (without the paging noise)
  useEffect(() => {
    const p = new URLSearchParams();
    if (dq) p.set("q", dq);
    for (const [k, v] of Object.entries(filters)) if (v && !(k === "status" && v === "active")) p.set(k, v);
    const s = p.toString();
    router.replace(`/dashboard/medicines${s ? `?${s}` : ""}`, { scroll: false });
  }, [dq, filters, router]);

  const { data, error, loading, reload } = useFetch<Page<MedicineDto>>(`${t("/medicines")}?${query}`);
  const { data: cats } = useFetch<{ items: Category[] }>(t("/categories"));
  const { data: facets } = useFetch<{ manufacturers: string[] }>(t("/medicines/facets"));

  const writable = can("medicines.write");
  const sortHeader = (key: SortKey, label: string) => (
    <button
      type="button"
      className="inline-flex items-center gap-1 uppercase hover:text-foreground"
      onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }))}
      aria-label={`Sort by ${label}`}
    >
      {label}
      {sort.key === key ? sort.dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-40" />}
    </button>
  );

  const columns = useMemo<ColumnDef<MedicineDto>[]>(
    () => [
      ...(writable
        ? [
            {
              id: "select",
              header: ({ table }) => (
                <Checkbox aria-label="Select all on this page" checked={table.getIsAllPageRowsSelected()} ref={(el) => { if (el) el.indeterminate = table.getIsSomePageRowsSelected(); }} onChange={table.getToggleAllPageRowsSelectedHandler()} />
              ),
              cell: ({ row }) => <Checkbox aria-label={`Select ${row.original.brandName}`} checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />,
            } as ColumnDef<MedicineDto>,
          ]
        : []),
      {
        id: "brandName",
        header: () => sortHeader("brandName", "Medicine"),
        cell: ({ row: { original: m } }) => (
          <div className="min-w-56">
            <Link href={`/dashboard/medicines/${m.id}`} className="font-medium hover:text-primary hover:underline">{m.brandName}</Link>
            <p className="text-xs text-muted-foreground">
              {[m.genericName, m.strength, m.dosageForm, m.packSize].filter(Boolean).join(" · ") || "—"}
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {m.prescriptionRequired && <Badge variant="danger">Rx</Badge>}
              {!m.isPublic && <Badge variant="muted"><EyeOff className="size-3" />Hidden</Badge>}
              {m.archivedAt && <Badge variant="outline">Archived</Badge>}
              {m.kind !== "MEDICINE" && <Badge variant="outline">{ITEM_KIND_LABELS[m.kind]}</Badge>}
            </div>
          </div>
        ),
      },
      { id: "sku", header: () => sortHeader("sku", "SKU"), cell: ({ row }) => <span className="whitespace-nowrap font-mono text-xs">{row.original.sku}</span> },
      { id: "manufacturer", header: () => sortHeader("manufacturer", "Manufacturer"), cell: ({ row }) => <span className="text-muted-foreground">{row.original.manufacturer ?? "—"}</span> },
      { id: "category", header: "Category", cell: ({ row }) => row.original.category?.name ?? <span className="text-muted-foreground">—</span> },
      { id: "mrp", header: () => sortHeader("mrp", "MRP"), cell: ({ row }) => <span className="tabular-nums">{formatINR(row.original.mrp)}</span> },
      {
        id: "stockQuantity",
        header: () => sortHeader("stockQuantity", "Stock"),
        cell: ({ row: { original: m } }) => (
          <div className="space-y-1">
            <span className="tabular-nums font-medium">{m.stockQuantity}</span>
            <div><AvailabilityPill value={m.availability} /></div>
          </div>
        ),
      },
      {
        id: "expiry",
        header: "Next expiry",
        cell: ({ row: { original: m } }) => {
          if (!m.expiryDate) return <span className="text-muted-foreground">—</span>;
          const days = Math.floor((new Date(m.expiryDate).getTime() - Date.now()) / 86_400_000);
          return <span className={cn("tabular-nums text-xs", days < 0 ? "font-semibold text-danger-fg" : days < 90 ? "text-warning-fg" : "")}>{formatIST(m.expiryDate, "date")}{days < 0 ? " (expired)" : ""}</span>;
        },
      },
      { id: "updatedAt", header: () => sortHeader("updatedAt", "Updated"), cell: ({ row }) => <span className="whitespace-nowrap text-xs text-muted-foreground">{formatIST(row.original.updatedAt)}</span> },
      { id: "actions", header: () => <span className="sr-only">Actions</span>, cell: ({ row }) => <RowActions m={row.original} onDone={reload} /> },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [writable, sort, reload],
  );

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    enableRowSelection: writable,
    state: { rowSelection: selection },
    onRowSelectionChange: setSelection,
  });

  const selected = (data?.items ?? []).filter((m) => selection[m.id]);
  const activeFilterCount = Object.entries(filters).filter(([k, v]) => v && !(k === "status" && v === "active")).length + (dq ? 1 : 0);

  return (
    <div>
      <PageHeader
        title="Medicines"
        description="Your private master inventory. Public visitors only see the last published snapshot."
        actions={
          <>
            {can("inventory.import") && (
              <>
                <Button variant="outline" onClick={() => download(t("/export/medicines.xlsx"), "medicines.xlsx").catch((e) => toast.error(errorMessage(e)))}><Download /> Excel</Button>
                <Button variant="outline" onClick={() => download(t("/export/medicines.csv"), "medicines.csv").catch((e) => toast.error(errorMessage(e)))}><Download /> CSV</Button>
              </>
            )}
            {writable && <Link href="/dashboard/medicines/new" className={buttonVariants()} data-testid="add-medicine"><Plus /> Add medicine</Link>}
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="grid gap-3 border-b p-4 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-10 pl-9" placeholder="Search brand, generic, manufacturer or SKU" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search medicines" data-testid="medicine-search" />
          </div>
          <Select className="h-10" aria-label="Category" value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}>
            <option value="">All categories</option>
            <option value="none">Uncategorised</option>
            {cats?.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Select className="h-10" aria-label="Availability" value={filters.availability} onChange={(e) => setFilters({ ...filters, availability: e.target.value })} data-testid="filter-availability">
            <option value="">Any availability</option>
            {AVAILABILITY.map((a) => <option key={a} value={a}>{AVAILABILITY_LABELS[a].en}</option>)}
          </Select>
          <Select className="h-10" aria-label="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="all">All</option>
          </Select>
          <Select className="h-10" aria-label="Item type" value={filters.kind} onChange={(e) => setFilters({ ...filters, kind: e.target.value })}>
            <option value="">All item types</option>
            {ITEM_KINDS.map((k) => <option key={k} value={k}>{ITEM_KIND_LABELS[k]}</option>)}
          </Select>
          <Select className="h-10" aria-label="Prescription" value={filters.rx} onChange={(e) => setFilters({ ...filters, rx: e.target.value })}>
            <option value="">Rx and OTC</option>
            <option value="true">Prescription required</option>
            <option value="false">No prescription</option>
          </Select>
          <Select className="h-10" aria-label="Manufacturer" value={filters.manufacturer} onChange={(e) => setFilters({ ...filters, manufacturer: e.target.value })}>
            <option value="">All manufacturers</option>
            {facets?.manufacturers.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <div className="flex items-center gap-3">
            <Checkbox label="Expiring soon" checked={filters.expiring === "true"} onChange={(e) => setFilters({ ...filters, expiring: e.target.checked ? "true" : "" })} />
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => { setQ(""); setFilters({ categoryId: "", availability: "", kind: "", rx: "", manufacturer: "", status: "active", expiring: "" }); }}>
                <X /> Clear ({activeFilterCount})
              </Button>
            )}
          </div>
        </div>

        {selected.length > 0 && <BulkBar selected={selected} categories={cats?.items ?? []} onDone={() => { setSelection({}); reload(); }} />}

        {error && <div className="p-4"><Alert variant="danger" title="Could not load medicines">{error}</Alert></div>}
        {!data && loading ? (
          <LoadingRows rows={8} cols={6} />
        ) : data && data.items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Pill />}
              title={activeFilterCount ? "No medicines match these filters" : "No medicines yet"}
              description={activeFilterCount ? "Try a different search or clear filters." : "Add medicines one by one or import your billing software export."}
              action={writable && !activeFilterCount ? <div className="flex gap-2"><Link href="/dashboard/medicines/new" className={buttonVariants()}><Plus /> Add medicine</Link><Link href="/dashboard/import-export" className={buttonVariants({ variant: "outline" })}>Import Excel</Link></div> : undefined}
            />
          </div>
        ) : (
          <div className={cn(loading && "opacity-60 transition-opacity")}>
            <Table data-testid="medicine-table">
              <THead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>{hg.headers.map((h) => <TH key={h.id} className={h.id === "select" ? "w-10" : undefined}>{flexRender(h.column.columnDef.header, h.getContext())}</TH>)}</tr>
                ))}
              </THead>
              <TBody>
                {table.getRowModel().rows.map((row) => (
                  <TR key={row.id} data-state={row.getIsSelected() ? "selected" : undefined} className={cn(row.getIsSelected() && "bg-accent/50")} data-testid="medicine-row">
                    {row.getVisibleCells().map((cell) => <TD key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TD>)}
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
        )}
        {data && data.total > 0 && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} pageSize={pageSize} onPage={setPage} onPageSize={setPageSize} />}
      </Card>
    </div>
  );
}

function RowActions({ m, onDone }: { m: MedicineDto; onDone: () => void }) {
  const { t, can } = useSession();
  const [open, setOpen] = useState(false);
  const [stockOpen, setStockOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!can("medicines.write")) return <Link href={`/dashboard/medicines/${m.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>View</Link>;

  const toggleArchive = async () => {
    setBusy(true);
    try {
      await api(t(`/medicines/${m.id}/${m.archivedAt ? "restore" : "archive"}`), { method: "POST" });
      toast.success(m.archivedAt ? "Medicine restored" : "Medicine archived");
      setConfirm(false);
      onDone();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex justify-end">
      <Button variant="ghost" size="icon" aria-label={`Actions for ${m.brandName}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}><MoreHorizontal /></Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-9 z-20 w-44 rounded-lg border bg-card p-1 text-sm shadow-lg" role="menu">
            <Link href={`/dashboard/medicines/${m.id}`} className="block rounded-md px-3 py-2 hover:bg-muted" role="menuitem">Edit details</Link>
            <button className="block w-full rounded-md px-3 py-2 text-left hover:bg-muted" role="menuitem" onClick={() => { setOpen(false); setStockOpen(true); }}>Adjust stock</button>
            <button className="block w-full rounded-md px-3 py-2 text-left hover:bg-muted" role="menuitem" onClick={() => { setOpen(false); setConfirm(true); }}>{m.archivedAt ? "Restore" : "Archive"}</button>
          </div>
        </>
      )}
      <StockDialog m={m} open={stockOpen} onOpenChange={setStockOpen} onDone={onDone} />
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={m.archivedAt ? `Restore ${m.brandName}?` : `Archive ${m.brandName}?`}
        description={m.archivedAt ? "It will appear in your inventory again and can be included in the next publication." : "Archived items are excluded from future stock publications. History is preserved and you can restore it any time."}
        confirmLabel={m.archivedAt ? "Restore" : "Archive"}
        destructive={!m.archivedAt}
        loading={busy}
        onConfirm={toggleArchive}
      />
    </div>
  );
}

function BulkBar({ selected, categories, onDone }: { selected: MedicineDto[]; categories: Category[]; onDone: () => void }) {
  const { t } = useSession();
  const [busy, setBusy] = useState<string | null>(null);
  const [catOpen, setCatOpen] = useState(false);
  const [catId, setCatId] = useState("");
  const [stockOpen, setStockOpen] = useState(false);
  const [stocks, setStocks] = useState<Record<string, string>>({});
  const [archiveOpen, setArchiveOpen] = useState(false);
  const ids = selected.map((m) => m.id);
  const anyArchived = selected.some((m) => m.archivedAt);

  const run = async (key: string, body: unknown, msg: string) => {
    setBusy(key);
    try {
      const r = await api<{ affected: number }>(t("/medicines/bulk"), { body });
      toast.success(`${msg} (${r.affected})`);
      setCatOpen(false);
      setStockOpen(false);
      setArchiveOpen(false);
      onDone();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const stockItems = selected.map((m) => ({ id: m.id, stockQuantity: Number(stocks[m.id] ?? m.stockQuantity) }));
  const stockValid = stockItems.every((s) => Number.isInteger(s.stockQuantity) && s.stockQuantity >= 0);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b bg-accent/60 px-4 py-2.5 text-sm" data-testid="bulk-bar">
      <span className="font-medium">{selected.length} selected</span>
      <span className="mx-1 h-4 w-px bg-border" />
      <Button size="sm" variant="outline" onClick={() => { setStocks({}); setStockOpen(true); }}><PackagePlus /> Update stock</Button>
      <Button size="sm" variant="outline" onClick={() => setCatOpen(true)}><FolderInput /> Set category</Button>
      <Button size="sm" variant="outline" loading={busy === "show"} onClick={() => run("show", { action: "setPublic", ids, isPublic: true }, "Shown on public site at next publication")}><Eye /> Show publicly</Button>
      <Button size="sm" variant="outline" loading={busy === "hide"} onClick={() => run("hide", { action: "setPublic", ids, isPublic: false }, "Hidden from public site at next publication")}><EyeOff /> Hide publicly</Button>
      {anyArchived ? (
        <Button size="sm" variant="outline" loading={busy === "restore"} onClick={() => run("restore", { action: "restore", ids }, "Restored")}><RotateCcw /> Restore</Button>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setArchiveOpen(true)} data-testid="bulk-archive"><Archive /> Archive</Button>
      )}

      <ConfirmDialog open={archiveOpen} onOpenChange={setArchiveOpen} title={`Archive ${selected.length} medicine(s)?`} description="Archived items are excluded from future publications. You can restore them later." confirmLabel="Archive" destructive loading={busy === "archive"} onConfirm={() => run("archive", { action: "archive", ids }, "Archived")} />

      <Dialog open={catOpen} onOpenChange={setCatOpen} title="Set category" description={`Applies to ${selected.length} selected medicine(s).`} size="sm" footer={<><Button variant="outline" onClick={() => setCatOpen(false)}>Cancel</Button><Button loading={busy === "cat"} onClick={() => run("cat", { action: "setCategory", ids, categoryId: catId || null }, "Category updated")}>Apply</Button></>}>
        <Field label="Category" htmlFor="bulk-cat">
          <Select id="bulk-cat" className="h-10" value={catId} onChange={(e) => setCatId(e.target.value)}>
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
      </Dialog>

      <Dialog open={stockOpen} onOpenChange={setStockOpen} title="Bulk stock update" description="Enter the new counted quantity for each item. All changes are saved together." size="lg" footer={<><Button variant="outline" onClick={() => setStockOpen(false)}>Cancel</Button><Button disabled={!stockValid} loading={busy === "stock"} onClick={() => run("stock", { action: "setStock", items: stockItems, note: "Bulk stock update" }, "Stock updated")}>Save all</Button></>}>
        <div className="max-h-[50vh] divide-y overflow-y-auto rounded-lg border">
          {selected.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-4 px-3 py-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{m.brandName}</p>
                <p className="text-xs text-muted-foreground">{m.sku} · current {m.stockQuantity}</p>
              </div>
              <Input aria-label={`New stock for ${m.brandName}`} className="h-9 w-28" type="number" min={0} value={stocks[m.id] ?? String(m.stockQuantity)} onChange={(e) => setStocks((s) => ({ ...s, [m.id]: e.target.value }))} />
            </div>
          ))}
        </div>
      </Dialog>
    </div>
  );
}
