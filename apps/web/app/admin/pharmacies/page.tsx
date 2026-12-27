"use client";

import { TENANT_TYPE_LABELS } from "@pharmasetu/shared";
import { statusVariant, type AdminTenantRow } from "@/components/admin/admin-utils";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FreshnessBadge, LoadingRows } from "@/components/dashboard/widgets";
import { Badge, buttonVariants, Card, Input, PageHeader, Progress, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { useDebounced, useFetch } from "@/lib/hooks";

export default function AdminPharmacies() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const dq = useDebounced(q);
  const qs = new URLSearchParams({ ...(dq ? { q: dq } : {}), ...(status ? { status } : {}) });
  const { data } = useFetch<{ items: AdminTenantRow[] }>(`/api/admin/tenants?${qs}`);

  return (
    <div>
      <PageHeader title="Pharmacies" description="All tenants on the platform." actions={<Link href="/admin/pharmacies/new" className={buttonVariants()}><Plus /> New pharmacy</Link>} />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-10 pl-9" placeholder="Search name or slug" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search pharmacies" />
          </div>
          <Select className="h-10 sm:w-48" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="">All statuses</option>
            <option value="ONBOARDING">Onboarding</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </Select>
        </div>
        {!data ? <LoadingRows /> : (
          <Table data-testid="admin-tenants">
            <THead><tr><TH>Pharmacy</TH><TH>Type</TH><TH>Status</TH><TH>Owner</TH><TH className="text-right">Medicines</TH><TH>Stock publication</TH><TH>Onboarding</TH><TH>Plan</TH></tr></THead>
            <TBody>
              {data.items.map((t) => (
                <TR key={t.id}>
                  <TD><Link href={`/admin/pharmacies/${t.id}`} className="font-medium hover:underline">{t.name}</Link><p className="text-xs text-muted-foreground">/{t.slug} {t.isDemo && <Badge variant="warning" className="ml-1">Demo</Badge>}</p></TD>
                  <TD className="text-xs">{TENANT_TYPE_LABELS[t.type].en}</TD>
                  <TD><Badge variant={statusVariant(t.status)}>{t.status.toLowerCase()}</Badge></TD>
                  <TD className="text-xs">{t.owner ? <>{t.owner.name}<p className="text-muted-foreground">{t.owner.email}</p></> : "—"}</TD>
                  <TD className="text-right tabular-nums">{t.medicineCount}</TD>
                  <TD><FreshnessBadge f={t.freshness} /></TD>
                  <TD className="w-32"><Progress value={t.onboarding} /><span className="text-xs text-muted-foreground">{t.onboarding}%</span></TD>
                  <TD className="text-xs">{t.subscription.plan ?? "—"}<p className="text-muted-foreground">{t.subscription.status}</p></TD>
                </TR>
              ))}
              {data.items.length === 0 && <tr><TD colSpan={8} className="py-8 text-center text-muted-foreground">No pharmacies match.</TD></tr>}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
