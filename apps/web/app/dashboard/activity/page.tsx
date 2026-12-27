"use client";

import { formatIST, type ActivityEntry } from "@pharmasetu/shared";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Card, Input, PageHeader, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { useDebounced, useFetch } from "@/lib/hooks";
import type { Page } from "@/lib/types";

const GROUPS = [
  ["", "All activity"],
  ["auth", "Sign-ins & passwords"],
  ["medicine", "Medicines"],
  ["batch", "Batches"],
  ["category", "Categories"],
  ["inventory", "Import / export"],
  ["stock", "Stock publications"],
  ["licence", "Licences"],
  ["pharmacist", "Pharmacists"],
  ["pricelist", "Price lists"],
  ["profile", "Profile"],
  ["website", "Website"],
  ["settings", "Settings"],
  ["staff", "Staff"],
  ["qr", "QR downloads"],
  ["compliance", "Readiness"],
  ["admin", "Platform admin actions"],
] as const;

export default function ActivityPage() {
  const { t, can } = useSession();
  const [q, setQ] = useState("");
  const dq = useDebounced(q);
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [dq, action]);
  const qs = new URLSearchParams({ page: String(page), pageSize: "50", ...(dq ? { q: dq } : {}), ...(action ? { action } : {}) });
  const { data, error } = useFetch<Page<ActivityEntry>>(can("activity.view") ? `${t("/activity")}?${qs}` : null);

  if (!can("activity.view")) return <Alert variant="warning">Your role cannot view the activity log.</Alert>;

  return (
    <div>
      <PageHeader title="Activity log" description="A record of who changed what and when. The app only ever adds entries; it never edits or deletes them." />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-10 pl-9" placeholder="Search descriptions" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search activity" />
          </div>
          <Select className="h-10 sm:w-56" value={action} onChange={(e) => setAction(e.target.value)} aria-label="Filter by type">
            {GROUPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </div>
        {error && <div className="p-4"><Alert variant="danger">{error}</Alert></div>}
        {!data ? <LoadingRows rows={10} cols={4} /> : (
          <>
            <Table>
              <THead><tr><TH>When (IST)</TH><TH>Who</TH><TH>Action</TH><TH>Description</TH></tr></THead>
              <TBody>
                {data.items.map((a) => (
                  <TR key={a.id}>
                    <TD className="whitespace-nowrap text-xs">{formatIST(a.createdAt)}</TD>
                    <TD>{a.userName ?? "System"}</TD>
                    <TD><Badge variant="outline" className="font-mono text-[11px]">{a.action}</Badge></TD>
                    <TD>{a.summary}</TD>
                  </TR>
                ))}
                {data.items.length === 0 && <tr><TD colSpan={4} className="py-8 text-center text-muted-foreground">No activity matches.</TD></tr>}
              </TBody>
            </Table>
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} pageSize={50} onPage={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
