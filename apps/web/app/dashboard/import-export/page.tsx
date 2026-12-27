"use client";

import { IMPORT_FIELDS, formatIST, requiredFieldsFor, type ColumnMapping, type ImportFieldKey, type ImportMode } from "@pharmasetu/shared";
import { ArrowLeft, ArrowRight, CheckCircle2, Download, FileSpreadsheet, FileUp, RefreshCw, Send, Upload, XCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, buttonVariants, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, PageHeader, Select, Table, TBody, TD, TH, THead, TR, Tabs } from "@/components/ui";
import { api, ApiError, download, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { cn } from "@/lib/utils";

interface Uploaded {
  id: string;
  fileName: string;
  headers: string[];
  totalRows: number;
  suggestedMapping: ColumnMapping;
  sampleRows: Record<string, unknown>[];
}
interface PreviewRow {
  rowNumber: number;
  action: "create" | "update" | "unchanged" | "error";
  sku: string | null;
  brandName: string | null;
  stockQuantity: number | null;
  mrp: string | null;
  errors: { column: string | null; message: string }[];
  warnings: string[];
}
interface Preview {
  summary: { totalRows: number; create: number; update: number; unchanged: number; errors: number; warnings: number };
  rows: PreviewRow[];
  errors: { rowNumber: number; column: string | null; message: string }[];
}
interface CommitResult { id: string; status: string; created: number; updated: number; skipped: number; errors: number }
interface Job { id: string; fileName: string; mode: ImportMode; status: string; totalRows: number; createdCount: number; updatedCount: number; skippedCount: number; errorCount: number; userName: string | null; createdAt: string }

const STEPS = ["Upload", "Map columns", "Preview & confirm", "Done"];

export default function ImportExportPage() {
  const { t, can } = useSession();
  const [step, setStep] = useState(0);
  const [uploaded, setUploaded] = useState<Uploaded | null>(null);
  const [mode, setMode] = useState<ImportMode>("FULL");
  const [mapping, setMapping] = useState<ColumnMapping>({});
  const [preview, setPreview] = useState<Preview | null>(null);
  const [result, setResult] = useState<CommitResult | null>(null);
  const history = useFetch<{ items: Job[] }>(can("inventory.import") ? t("/imports") : null);

  const restart = () => {
    setStep(0);
    setUploaded(null);
    setPreview(null);
    setResult(null);
    setMapping({});
  };

  if (!can("inventory.import")) return <Alert variant="warning" title="No permission">Your role cannot import or export inventory.</Alert>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import & export"
        description="Update your inventory from a billing-software export (CSV or Excel). Nothing is published until you confirm a stock publication."
        actions={
          <>
            <Button variant="outline" onClick={() => download(t("/imports/template.xlsx"), "pharmasetu-inventory-template.xlsx").catch((e) => toast.error(errorMessage(e)))} data-testid="download-template"><FileSpreadsheet /> Download template</Button>
            <Button variant="outline" onClick={() => download(t("/export/medicines.xlsx"), "medicines.xlsx").catch((e) => toast.error(errorMessage(e)))}><Download /> Export Excel</Button>
            <Button variant="outline" onClick={() => download(t("/export/medicines.csv"), "medicines.csv").catch((e) => toast.error(errorMessage(e)))}><Download /> Export CSV</Button>
          </>
        }
      />

      <ol className="flex flex-wrap gap-2 text-sm" aria-label="Import steps">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("flex items-center gap-2 rounded-full border px-3 py-1", i === step ? "border-primary bg-accent font-medium text-accent-foreground" : i < step ? "text-success-fg" : "text-muted-foreground")} aria-current={i === step ? "step" : undefined}>
            <span className={cn("grid size-5 place-items-center rounded-full text-xs", i < step ? "bg-success-bg" : i === step ? "bg-primary text-primary-foreground" : "bg-muted")}>{i < step ? "✓" : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <UploadStep
          onUploaded={(u) => {
            setUploaded(u);
            setMapping(u.suggestedMapping);
            setStep(1);
          }}
        />
      )}
      {step === 1 && uploaded && (
        <MappingStep uploaded={uploaded} mode={mode} setMode={setMode} mapping={mapping} setMapping={setMapping} onBack={restart} onPreview={(p) => { setPreview(p); setStep(2); }} />
      )}
      {step === 2 && uploaded && preview && (
        <PreviewStep uploaded={uploaded} mode={mode} mapping={mapping} preview={preview} onBack={() => setStep(1)} onDone={(r) => { setResult(r); setStep(3); history.reload(); }} />
      )}
      {step === 3 && result && (
        <Card data-testid="import-result">
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-8 text-success-fg" />
              <div>
                <p className="text-lg font-semibold">Import completed</p>
                <p className="text-sm text-muted-foreground">Your private inventory has been updated. Visitors will see these changes after your next stock publication.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              {([["created", "Created", result.created], ["updated", "Updated", result.updated], ["skipped", "Skipped (errors)", result.skipped], ["errors", "Row errors", result.errors]] as const).map(([k, l, v]) => (
                <div key={k} className="rounded-lg border p-3">
                  <p className="text-xs text-muted-foreground">{l}</p>
                  <p className="text-2xl font-semibold tabular-nums" data-testid={`result-${k}`}>{v}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {can("stock.prepare") && <Link href="/dashboard/stock-publications" className={buttonVariants()}><Send /> Review & publish stock update</Link>}
              {result.errors > 0 && <Button variant="outline" onClick={() => download(t(`/imports/${result.id}/errors.xlsx`), "import-errors.xlsx")}><Download /> Download error report</Button>}
              <Button variant="ghost" onClick={restart}><RefreshCw /> Import another file</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Import history</CardTitle><CardDescription>Last 50 imports for this pharmacy.</CardDescription></CardHeader>
        {!history.data ? <LoadingRows rows={3} /> : (
          <Table>
            <THead><tr><TH>When</TH><TH>File</TH><TH>Mode</TH><TH>Status</TH><TH className="text-right">Rows</TH><TH className="text-right">Created</TH><TH className="text-right">Updated</TH><TH className="text-right">Errors</TH><TH>By</TH><TH /></tr></THead>
            <TBody>
              {history.data.items.map((j) => (
                <TR key={j.id}>
                  <TD className="whitespace-nowrap text-xs">{formatIST(j.createdAt)}</TD>
                  <TD className="max-w-56 truncate">{j.fileName}</TD>
                  <TD>{j.mode === "FULL" ? "Full" : "Stock only"}</TD>
                  <TD><Badge variant={j.status === "COMPLETED" ? "success" : j.status === "FAILED" ? "danger" : "muted"}>{j.status === "UPLOADED" ? "Not committed" : j.status.toLowerCase()}</Badge></TD>
                  <TD className="text-right tabular-nums">{j.totalRows}</TD>
                  <TD className="text-right tabular-nums">{j.createdCount}</TD>
                  <TD className="text-right tabular-nums">{j.updatedCount}</TD>
                  <TD className="text-right tabular-nums">{j.errorCount}</TD>
                  <TD>{j.userName ?? "—"}</TD>
                  <TD>{j.errorCount > 0 && <Button size="sm" variant="ghost" onClick={() => download(t(`/imports/${j.id}/errors.xlsx`), "import-errors.xlsx")}><Download /> Errors</Button>}</TD>
                </TR>
              ))}
              {history.data.items.length === 0 && <tr><TD colSpan={10} className="py-6 text-center text-muted-foreground">No imports yet.</TD></tr>}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}

function UploadStep({ onUploaded }: { onUploaded: (u: Uploaded) => void }) {
  const { t } = useSession();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const send = useCallback(
    async (file: File) => {
      setErr(null);
      if (!/\.(csv|xlsx)$/i.test(file.name)) return setErr("Please choose a .csv or .xlsx file.");
      const form = new FormData();
      form.append("file", file);
      setBusy(true);
      try {
        onUploaded(await api<Uploaded>(t("/imports"), { form }));
      } catch (e) {
        setErr(e instanceof ApiError && e.status === 402 ? `${e.message} — upgrade your plan on the Subscription page.` : errorMessage(e));
      } finally {
        setBusy(false);
        if (input.current) input.current.value = "";
      }
    },
    [onUploaded, t],
  );

  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        {err && <Alert variant="danger" title="Upload failed">{err}</Alert>}
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload CSV or Excel file"
          data-testid="dropzone"
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) void send(f); }}
          className={cn("flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors", drag ? "border-primary bg-accent" : "hover:border-primary/60 hover:bg-muted/40")}
        >
          <div className="rounded-full bg-accent p-3 text-primary">{busy ? <RefreshCw className="size-6 animate-spin" /> : <FileUp className="size-6" />}</div>
          <div>
            <p className="font-medium">{busy ? "Reading your file…" : "Drag & drop your stock file here, or click to browse"}</p>
            <p className="text-sm text-muted-foreground">CSV or Excel (.xlsx), up to 5,000 rows. The first row must contain column headings.</p>
          </div>
          <input ref={input} type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" data-testid="import-file" onChange={(e) => e.target.files?.[0] && void send(e.target.files[0])} />
        </div>
        <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
          <li>• Headings from most billing software are recognised automatically (Item Name, M.R.P, Qty, Closing Stock…).</li>
          <li>• Existing items are matched by SKU. Blank cells never overwrite existing values.</li>
          <li>• All valid rows are saved in a single transaction — a failure leaves inventory unchanged.</li>
        </ul>
      </CardContent>
    </Card>
  );
}

function MappingStep({ uploaded, mode, setMode, mapping, setMapping, onBack, onPreview }: { uploaded: Uploaded; mode: ImportMode; setMode: (m: ImportMode) => void; mapping: ColumnMapping; setMapping: (m: ColumnMapping) => void; onBack: () => void; onPreview: (p: Preview) => void }) {
  const { t } = useSession();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const required = requiredFieldsFor(mode);
  const fields = IMPORT_FIELDS.filter((f) => mode === "FULL" || f.stockOnly);
  const missing = required.filter((k) => !mapping[k]);
  const used = Object.values(mapping).filter(Boolean);

  const run = async () => {
    setBusy(true);
    setErr(null);
    try {
      const clean = Object.fromEntries(Object.entries(mapping).filter(([k, v]) => v && fields.some((f) => f.key === k)));
      onPreview(await api<Preview>(t(`/imports/${uploaded.id}/preview`), { body: { mode, mapping: clean } }));
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><FileSpreadsheet className="size-5 text-primary" /> {uploaded.fileName}</CardTitle>
        <CardDescription>{uploaded.totalRows} data rows · {uploaded.headers.length} columns. Check how each column maps to PharmaSetu fields.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {err && <Alert variant="danger" title="Cannot preview">{err}</Alert>}
        <div className="space-y-2">
          <p className="text-sm font-medium">Import type</p>
          <Tabs value={mode} onChange={(v) => setMode(v as ImportMode)} tabs={[{ value: "FULL", label: "Full product data" }, { value: "STOCK_ONLY", label: "Stock quantities only" }]} />
          <p className="text-xs text-muted-foreground">{mode === "FULL" ? "Creates new items and updates details, prices and stock of existing items." : "Only updates stock of existing items matched by SKU. Unknown SKUs are reported as errors."}</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {fields.map((f) => {
            const isReq = required.includes(f.key as ImportFieldKey);
            const value = mapping[f.key as ImportFieldKey] ?? "";
            return (
              <div key={f.key} className="flex items-center gap-3 rounded-lg border p-2.5">
                <label htmlFor={`map-${f.key}`} className="w-1/2 text-sm">
                  {f.label}
                  {isReq && <span className="ml-0.5 text-destructive">*</span>}
                </label>
                <Select id={`map-${f.key}`} className={cn("h-9 w-1/2", isReq && !value && "border-destructive")} value={value} onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value || undefined })}>
                  <option value="">— Not in file —</option>
                  {uploaded.headers.map((h) => <option key={h} value={h} disabled={used.includes(h) && value !== h}>{h}</option>)}
                </Select>
              </div>
            );
          })}
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">First rows of your file</p>
          <Table className="text-xs">
            <THead><tr>{uploaded.headers.map((h) => <TH key={h}>{h}</TH>)}</tr></THead>
            <TBody>{uploaded.sampleRows.map((r, i) => <TR key={i}>{uploaded.headers.map((h) => <TD key={h} className="whitespace-nowrap">{String(r[h] ?? "")}</TD>)}</TR>)}</TBody>
          </Table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" onClick={onBack}><ArrowLeft /> Choose another file</Button>
          <div className="flex items-center gap-3">
            {missing.length > 0 && <span className="text-sm text-destructive">Map required: {missing.join(", ")}</span>}
            <Button onClick={run} loading={busy} disabled={missing.length > 0} data-testid="preview-import">Preview changes <ArrowRight /></Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PreviewStep({ uploaded, mode, mapping, preview, onBack, onDone }: { uploaded: Uploaded; mode: ImportMode; mapping: ColumnMapping; preview: Preview; onBack: () => void; onDone: (r: CommitResult) => void }) {
  const { t } = useSession();
  const s = preview.summary;
  const [filter, setFilter] = useState<string>(s.errors ? "error" : "all");
  const [skipInvalid, setSkipInvalid] = useState(false);
  const [confirmUpdates, setConfirmUpdates] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const rows = preview.rows.filter((r) => filter === "all" || r.action === filter || (filter === "warn" && r.warnings.length));
  const canCommit = s.create + s.update > 0 && (!s.errors || skipInvalid) && (!s.update || confirmUpdates);

  const commit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const clean = Object.fromEntries(Object.entries(mapping).filter(([, v]) => v));
      const r = await api<CommitResult>(t(`/imports/${uploaded.id}/commit`), { body: { mode, mapping: clean, skipInvalid, confirmUpdates } });
      toast.success(`Import complete: ${r.created} created, ${r.updated} updated`);
      onDone(r);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview</CardTitle>
        <CardDescription>Nothing has been saved yet. Review what will change.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {err && <Alert variant="danger" title="Import failed — no changes were saved">{err}</Alert>}
        <div className="grid gap-3 sm:grid-cols-5" data-testid="import-summary">
          {([["total", "Rows", s.totalRows, ""], ["create", "New items", s.create, "text-success-fg"], ["update", "Updates", s.update, "text-primary"], ["unchanged", "Unchanged", s.unchanged, "text-muted-foreground"], ["errors", "Rows with errors", s.errors, s.errors ? "text-danger-fg" : "text-muted-foreground"]] as const).map(([k, l, v, c]) => (
            <div key={k} className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">{l}</p>
              <p className={cn("text-2xl font-semibold tabular-nums", c)} data-testid={`summary-${k}`}>{v}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <Tabs value={filter} onChange={setFilter} tabs={[{ value: "all", label: "All" }, { value: "create", label: `New (${s.create})` }, { value: "update", label: `Updates (${s.update})` }, { value: "error", label: `Errors (${s.errors})` }, { value: "warn", label: `Warnings (${s.warnings})` }]} />
        </div>
        <div className="max-h-[420px] overflow-y-auto rounded-lg border">
          <Table>
            <THead className="sticky top-0"><tr><TH>Row</TH><TH>Action</TH><TH>SKU</TH><TH>Product</TH><TH className="text-right">Stock</TH><TH className="text-right">MRP</TH><TH>Issues</TH></tr></THead>
            <TBody>
              {rows.map((r) => (
                <TR key={r.rowNumber} className={cn(r.action === "error" && "bg-danger-bg/40")}>
                  <TD className="tabular-nums">{r.rowNumber}</TD>
                  <TD>
                    <Badge variant={r.action === "create" ? "success" : r.action === "update" ? "default" : r.action === "error" ? "danger" : "muted"}>
                      {r.action === "create" ? "New" : r.action === "update" ? "Update" : r.action === "error" ? "Error" : "Unchanged"}
                    </Badge>
                  </TD>
                  <TD className="font-mono text-xs">{r.sku ?? "—"}</TD>
                  <TD>{r.brandName ?? "—"}</TD>
                  <TD className="text-right tabular-nums">{r.stockQuantity ?? "—"}</TD>
                  <TD className="text-right tabular-nums">{r.mrp ?? "—"}</TD>
                  <TD className="text-xs">
                    {r.errors.map((e, i) => <p key={i} className="flex gap-1 text-danger-fg"><XCircle className="mt-0.5 size-3 shrink-0" />{e.column ? <strong>{e.column}:</strong> : null} {e.message}</p>)}
                    {r.warnings.map((w, i) => <p key={i} className="text-warning-fg">⚠ {w}</p>)}
                  </TD>
                </TR>
              ))}
              {rows.length === 0 && <tr><TD colSpan={7} className="py-6 text-center text-muted-foreground">No rows in this view.</TD></tr>}
            </TBody>
          </Table>
        </div>
        {preview.rows.length < s.totalRows && <p className="text-xs text-muted-foreground">Showing the first {preview.rows.length} rows. All {s.totalRows} rows will be processed.</p>}

        <div className="space-y-2 rounded-lg bg-muted/50 p-4">
          {s.errors > 0 && <Checkbox checked={skipInvalid} onChange={(e) => setSkipInvalid(e.target.checked)} label={`Skip the ${s.errors} row(s) with errors and import the rest (an error report will be saved)`} data-testid="skip-invalid" />}
          {s.update > 0 && <Checkbox checked={confirmUpdates} onChange={(e) => setConfirmUpdates(e.target.checked)} label={`I confirm ${s.update} existing item(s) will be updated`} data-testid="confirm-updates" />}
          {s.create + s.update === 0 && <p className="text-sm text-muted-foreground">There is nothing to import — every row is unchanged or has errors.</p>}
        </div>

        <div className="flex flex-wrap justify-between gap-2">
          <Button variant="ghost" onClick={onBack}><ArrowLeft /> Back to mapping</Button>
          <Button onClick={commit} loading={busy} disabled={!canCommit} data-testid="commit-import"><Upload /> Import {s.create + s.update} row(s)</Button>
        </div>
      </CardContent>
    </Card>
  );
}
