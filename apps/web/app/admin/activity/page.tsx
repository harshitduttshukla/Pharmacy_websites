"use client";

import { formatIST } from "@pharmasetu/shared";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Badge, Card, PageHeader, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { useFetch } from "@/lib/hooks";
import type { Page } from "@/lib/types";

interface Log { id: string; action: string; summary: string; tenant: string | null; user: string | null; ip: string | null; createdAt: string }

export default function AdminActivity() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const [tenantId, setTenantId] = useState("");
  useEffect(() => setPage(1), [action, tenantId]);
  const { data: tenants } = useFetch<{ items: { id: string; name: string }[] }>("/api/admin/tenants");
  const qs = new URLSearchParams({ page: String(page), pageSize: "50", ...(action ? { action } : {}), ...(tenantId ? { tenantId } : {}) });
  const { data } = useFetch<Page<Log>>(`/api/admin/audit-logs?${qs}`);
  return (
    <div>
      <PageHeader title="Audit log" description="Platform-wide security and change events." />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row">
          <Select className="h-10 sm:w-64" value={tenantId} onChange={(e) => setTenantId(e.target.value)} aria-label="Pharmacy">
            <option value="">All pharmacies</option>
            {tenants?.items.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
          <Select className="h-10 sm:w-56" value={action} onChange={(e) => setAction(e.target.value)} aria-label="Action type">
            <option value="">All actions</option>
            <option value="auth">Authentication</option>
            <option value="admin">Admin actions</option>
            <option value="stock">Publications</option>
            <option value="medicine">Medicines</option>
            <option value="inventory">Import / export</option>
            <option value="staff">Staff</option>
            <option value="lead">Leads</option>
          </Select>
        </div>
        {!data ? <LoadingRows rows={10} /> : (
          <>
            <Table>
              <THead><tr><TH>When (IST)</TH><TH>Pharmacy</TH><TH>User</TH><TH>Action</TH><TH>Description</TH><TH>IP</TH></tr></THead>
              <TBody>
                {data.items.map((l) => (
                  <TR key={l.id}>
                    <TD className="whitespace-nowrap text-xs">{formatIST(l.createdAt)}</TD>
                    <TD className="text-xs">{l.tenant ?? "Platform"}</TD>
                    <TD className="text-xs">{l.user ?? "System"}</TD>
                    <TD><Badge variant="outline" className="font-mono text-[11px]">{l.action}</Badge></TD>
                    <TD className="text-sm">{l.summary}</TD>
                    <TD className="font-mono text-xs text-muted-foreground">{l.ip ?? "—"}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} pageSize={50} onPage={setPage} />
          </>
        )}
      </Card>
    </div>
  );
}
