"use client";

import { IMPORT_FIELDS, parseExpiry, parseMoney, parseQuantity, suggestMapping, type ColumnMapping, type ImportFieldKey } from "@pharmasetu/shared";
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { MarketingCopy } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";
import { btn } from "./ui";

/** Minimal RFC-4180 CSV parser (quoted fields, escaped quotes) — enough for the bundled sample file. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

interface Row {
  n: number;
  sku: string;
  name: string;
  mrp: string | null;
  qty: number | null;
  expiry: string;
  problems: string[];
}

const SAMPLE_URL = "/samples/billing-export-sample.csv";

export function SampleImport({ x, lang }: { x: MarketingCopy["excel"]; lang: "en" | "hi" }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [mapping, setMapping] = useState<{ header: string; field: string }[]>([]);
  const [rows, setRows] = useState<Row[]>([]);

  const problemText = {
    en: { mrp: "MRP is not a number", qty: "Stock is missing", sku: "Item code missing", exp: "Expiry not recognised" },
    hi: { mrp: "MRP संख्या नहीं है", qty: "स्टॉक खाली है", sku: "आइटम कोड नहीं है", exp: "एक्सपायरी समझ नहीं आई" },
  }[lang];

  const run = async () => {
    setState("loading");
    try {
      const res = await fetch(SAMPLE_URL, { cache: "force-cache" });
      if (!res.ok) throw new Error("sample");
      const [header, ...data] = parseCsv(await res.text());
      const m: ColumnMapping = suggestMapping(header);
      const labels = Object.fromEntries(IMPORT_FIELDS.map((f) => [f.key, f.label]));
      setMapping(
        (Object.entries(m) as [ImportFieldKey, string][]).map(([k, h]) => ({ header: h, field: labels[k] ?? k })),
      );
      const col = (k: ImportFieldKey) => (m[k] ? header.indexOf(m[k]!) : -1);
      const get = (r: string[], k: ImportFieldKey) => (col(k) >= 0 ? (r[col(k)] ?? "").trim() : "");
      setRows(
        data.map((r, i) => {
          const problems: string[] = [];
          const sku = get(r, "sku");
          const mrpRaw = get(r, "mrp");
          const qtyRaw = get(r, "stockQuantity");
          const expRaw = get(r, "expiryDate");
          const mrp = parseMoney(mrpRaw);
          const qty = parseQuantity(qtyRaw);
          if (!sku) problems.push(problemText.sku);
          if (mrp === null) problems.push(problemText.mrp);
          if (qty === null) problems.push(problemText.qty);
          const exp = expRaw ? parseExpiry(expRaw) : null;
          if (expRaw && !exp) problems.push(problemText.exp);
          return {
            n: i + 2,
            sku,
            name: get(r, "brandName"),
            mrp,
            qty,
            expiry: exp ? exp.toISOString().slice(0, 7) : "—",
            problems,
          };
        }),
      );
      setState("done");
    } catch {
      setState("error");
    }
  };

  const ok = rows.filter((r) => r.problems.length === 0).length;
  const bad = rows.length - ok;

  return (
    <div className="rounded-lg bg-white p-5 ring-1 ring-site-line sm:p-7" data-testid="sample-import">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-md">
          <p className="flex items-center gap-2 text-lg font-semibold text-site-ink">
            <FileSpreadsheet className="size-5 text-forest" aria-hidden /> {x.tryTitle}
          </p>
          <p className="mt-1 text-sm text-site-muted">{x.tryDesc}</p>
        </div>
        <button type="button" onClick={run} disabled={state === "loading"} className={btn(state === "done" ? "outline" : "primary", "md")} data-testid="sample-import-run">
          {state === "done" ? <RotateCcw aria-hidden /> : <Play aria-hidden />} {state === "done" ? x.tryAgain : x.tryButton}
        </button>
      </div>

      <div aria-live="polite">
        {state === "error" && <p className="mt-5 text-sm text-destructive">{lang === "hi" ? "सैंपल फ़ाइल लोड नहीं हो सकी।" : "The sample file could not be loaded."}</p>}
        {state === "done" && (
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-site-muted">{x.detected}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {mapping.map((m) => (
                  <li key={m.header} className="rounded-md bg-site-soft px-3 py-1 text-xs text-site-ink ring-1 ring-site-line">
                    <span className="font-semibold">“{m.header}”</span> <span className="text-site-muted">→ {m.field}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-3 text-sm" data-testid="sample-import-summary">
              <span className="rounded-md bg-site-soft px-3 py-1 font-medium text-site-ink">
                {rows.length} {x.rowsRead}
              </span>
              <span className="rounded-md bg-emerald-50 px-3 py-1 font-medium text-emerald-800">
                {ok} {x.valid}
              </span>
              <span className="rounded-md bg-amber-50 px-3 py-1 font-medium text-amber-800">
                {bad} {x.problems}
              </span>
            </div>
            <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-xs text-site-muted">
                  <tr className="border-b border-site-line">
                    <th className="py-2 pr-3 font-medium">{x.cols.row}</th>
                    <th className="py-2 pr-3 font-medium">{x.cols.name}</th>
                    <th className="py-2 pr-3 text-right font-medium">{x.cols.mrp}</th>
                    <th className="py-2 pr-3 text-right font-medium">{x.cols.qty}</th>
                    <th className="py-2 pr-3 font-medium">{x.cols.expiry}</th>
                    <th className="py-2 font-medium">{x.cols.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.n} className={cn("border-b border-site-line/70", r.problems.length && "bg-amber-50/50")}>
                      <td className="py-2 pr-3 tabular-nums text-site-muted">{r.n}</td>
                      <td className="max-w-[220px] truncate py-2 pr-3 font-medium text-site-ink">{r.name}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{r.mrp ?? "—"}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{r.qty ?? "—"}</td>
                      <td className="py-2 pr-3 tabular-nums text-site-muted">{r.expiry}</td>
                      <td className="py-2">
                        {r.problems.length ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800">
                            <AlertTriangle className="size-3.5" aria-hidden /> {r.problems.join(", ")}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="size-3.5" aria-hidden /> {x.ok}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
