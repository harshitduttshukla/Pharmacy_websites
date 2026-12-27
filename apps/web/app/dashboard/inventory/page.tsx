"use client";

import { formatIST } from "@pharmasetu/shared";
import { CalendarX2, History, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { useSession } from "@/components/dashboard/session";
import { AvailabilityPill, LoadingRows, StatCard } from "@/components/dashboard/widgets";
import { Badge, Card, CardDescription, CardHeader, CardTitle, EmptyState, PageHeader, Table, TBody, TD, TH, THead, TR, Tabs } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import { TXN_LABELS, type InventoryTxn, type MedicineDto, type Page } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ExpiringBatch {
  id: string;
  batchNumber: string;
  expiryDate: string | null;
  quantity: number;
  expired: boolean;
  medicine: { id: string; brandName: string; sku: string };
}

export default function InventoryPage() {
  const { t } = useSession();
  const [tab, setTab] = useState("expiry");
  const [txPage, setTxPage] = useState(1);
  const { data: exp } = useFetch<{ days: number; items: ExpiringBatch[] }>(t("/inventory/expiring"));
  const { data: low } = useFetch<Page<MedicineDto>>(`${t("/medicines")}?availability=LOW_STOCK&sort=stockQuantity&pageSize=100`);
  const { data: out } = useFetch<Page<MedicineDto>>(`${t("/medicines")}?availability=OUT_OF_STOCK&pageSize=100`);
  const { data: txns } = useFetch<Page<InventoryTxn>>(`${t("/inventory/transactions")}?page=${txPage}&pageSize=25`);

  const expired = exp?.items.filter((b) => b.expired) ?? [];
  const expiring = exp?.items.filter((b) => !b.expired) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" description="Internal stock health: expiry, low stock and the full change log. None of this is published." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Expired batches with stock" value={exp ? expired.length : "…"} tone="danger" icon={<CalendarX2 />} />
        <StatCard label={`Expiring within ${exp?.days ?? 90} days`} value={exp ? expiring.length : "…"} tone="warning" icon={<CalendarX2 />} />
        <StatCard label="Low stock items" value={low?.total ?? "…"} tone="warning" icon={<TriangleAlert />} href="/dashboard/medicines?availability=LOW_STOCK" />
        <StatCard label="Out of stock items" value={out?.total ?? "…"} tone="danger" icon={<TriangleAlert />} href="/dashboard/medicines?availability=OUT_OF_STOCK" />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[{ value: "expiry", label: "Expiry" }, { value: "low", label: "Low & out of stock" }, { value: "log", label: "Change log" }]} />

      {tab === "expiry" && (
        <Card>
          <CardHeader><CardTitle>Batches expired or expiring soon</CardTitle><CardDescription>Batches with remaining quantity, earliest first. Window is set in Settings → Disclosure.</CardDescription></CardHeader>
          {!exp ? <LoadingRows /> : exp.items.length === 0 ? <div className="p-6"><EmptyState icon={<CalendarX2 />} title="Nothing expiring" description="No batches with stock expire within the alert window." /></div> : (
            <Table>
              <THead><tr><TH>Medicine</TH><TH>Batch</TH><TH>Expiry</TH><TH className="text-right">Qty</TH><TH>Status</TH></tr></THead>
              <TBody>
                {exp.items.map((b) => {
                  const days = b.expiryDate ? Math.ceil((new Date(b.expiryDate).getTime() - Date.now()) / 86_400_000) : null;
                  return (
                    <TR key={b.id}>
                      <TD><Link href={`/dashboard/medicines/${b.medicine.id}`} className="font-medium hover:underline">{b.medicine.brandName}</Link><p className="font-mono text-xs text-muted-foreground">{b.medicine.sku}</p></TD>
                      <TD className="font-mono text-xs">{b.batchNumber}</TD>
                      <TD>{b.expiryDate ? formatIST(b.expiryDate, "date") : "—"}</TD>
                      <TD className="text-right tabular-nums">{b.quantity}</TD>
                      <TD>{b.expired ? <Badge variant="danger">Expired</Badge> : <Badge variant="warning">{days} day{days === 1 ? "" : "s"} left</Badge>}</TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </Card>
      )}

      {tab === "low" && (
        <Card>
          <CardHeader><CardTitle>Low and out of stock</CardTitle><CardDescription>Update quantities from the Medicines page, then publish the weekly stock update.</CardDescription></CardHeader>
          {!low || !out ? <LoadingRows /> : (
            <Table>
              <THead><tr><TH>Medicine</TH><TH className="text-right">Stock</TH><TH className="text-right">Threshold</TH><TH>Availability</TH></tr></THead>
              <TBody>
                {[...low.items, ...out.items].map((m) => (
                  <TR key={m.id}>
                    <TD><Link href={`/dashboard/medicines/${m.id}`} className="font-medium hover:underline">{m.brandName}</Link><p className="font-mono text-xs text-muted-foreground">{m.sku}</p></TD>
                    <TD className="text-right tabular-nums">{m.stockQuantity}</TD>
                    <TD className="text-right tabular-nums text-muted-foreground">{m.lowStockThreshold}</TD>
                    <TD><AvailabilityPill value={m.availability} /></TD>
                  </TR>
                ))}
                {low.items.length + out.items.length === 0 && <tr><TD colSpan={4} className="py-6 text-center text-muted-foreground">All items are well stocked.</TD></tr>}
              </TBody>
            </Table>
          )}
        </Card>
      )}

      {tab === "log" && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><History className="size-4" /> Inventory change log</CardTitle><CardDescription>Every stock movement across all items.</CardDescription></CardHeader>
          {!txns ? <LoadingRows /> : (
            <>
              <Table>
                <THead><tr><TH>When</TH><TH>Medicine</TH><TH>Type</TH><TH className="text-right">Before → After</TH><TH>By</TH><TH>Note</TH></tr></THead>
                <TBody>
                  {txns.items.map((x) => (
                    <TR key={x.id}>
                      <TD className="whitespace-nowrap text-xs">{formatIST(x.createdAt)}</TD>
                      <TD><Link href={`/dashboard/medicines/${x.medicineId}`} className="hover:underline">{x.medicine?.brandName ?? "—"}</Link></TD>
                      <TD><Badge variant="outline">{TXN_LABELS[x.type]}</Badge></TD>
                      <TD className="text-right tabular-nums">{x.quantityBefore} → {x.quantityAfter} <span className={cn("ml-1 text-xs", x.change > 0 ? "text-success-fg" : x.change < 0 ? "text-danger-fg" : "text-muted-foreground")}>({x.change > 0 ? "+" : ""}{x.change})</span></TD>
                      <TD>{x.userName ?? "System"}</TD>
                      <TD className="max-w-64 truncate text-muted-foreground">{x.note ?? "—"}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <Pagination page={txns.page} totalPages={txns.totalPages} total={txns.total} pageSize={25} onPage={setTxPage} />
            </>
          )}
        </Card>
      )}
    </div>
  );
}
