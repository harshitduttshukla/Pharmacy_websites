"use client";

import { formatIST, TENANT_TYPE_LABELS, type TenantType } from "@pharmasetu/shared";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Card, EmptyState, PageHeader, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Lead { id: string; name: string; phone: string; email: string | null; pharmacyName: string | null; city: string | null; pharmacyType: TenantType | null; message: string | null; status: "NEW" | "CONTACTED" | "CLOSED"; createdAt: string }

export default function AdminLeads() {
  const { data, setData } = useFetch<{ items: Lead[] }>("/api/admin/leads");
  const setStatus = async (l: Lead, status: Lead["status"]) => {
    try {
      await api(`/api/admin/leads/${l.id}/status`, { body: { status } });
      setData({ items: data!.items.map((x) => (x.id === l.id ? { ...x, status } : x)) });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  return (
    <div>
      <PageHeader title="Demo requests" description="Submitted from the public contact form. Contact details are used only to respond to the request." />
      <Card>
        {!data ? <LoadingRows /> : data.items.length === 0 ? <div className="p-6"><EmptyState icon={<Inbox />} title="No requests yet" /></div> : (
          <Table>
            <THead><tr><TH>Received</TH><TH>Contact</TH><TH>Pharmacy</TH><TH>Message</TH><TH>Status</TH></tr></THead>
            <TBody>
              {data.items.map((l) => (
                <TR key={l.id}>
                  <TD className="whitespace-nowrap text-xs">{formatIST(l.createdAt)}</TD>
                  <TD><p className="font-medium">{l.name}</p><p className="text-xs">{l.phone}</p>{l.email && <p className="text-xs text-muted-foreground">{l.email}</p>}</TD>
                  <TD className="text-xs">{l.pharmacyName ?? "—"}<p className="text-muted-foreground">{[l.city, l.pharmacyType ? TENANT_TYPE_LABELS[l.pharmacyType].en : null].filter(Boolean).join(" · ")}</p></TD>
                  <TD className="max-w-80 text-xs">{l.message ?? "—"}</TD>
                  <TD><Select className="h-8 w-32" aria-label="Lead status" value={l.status} onChange={(e) => setStatus(l, e.target.value as Lead["status"])}><option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="CLOSED">Closed</option></Select></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
