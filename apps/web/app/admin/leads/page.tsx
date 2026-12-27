"use client";

import { formatIST, TENANT_TYPE_LABELS, type TenantType } from "@pharmasetu/shared";
import { Building2, Inbox } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Card, EmptyState, PageHeader, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface Lead { id: string; name: string; phone: string; email: string | null; pharmacyName: string | null; city: string | null; pharmacyType: TenantType | null; message: string | null; district: string | null; preferredLanguage: "en" | "hi" | null; source: string | null; consentAt: string | null; details: { storeName?: string | null; city?: string | null; theme?: string | null; color?: string | null; convertedTenantId?: string } | null; status: "NEW" | "CONTACTED" | "CLOSED" | "CONVERTED"; createdAt: string }

const SOURCE_LABEL: Record<string, string> = { contact: "Callback", callback: "Callback", demo: "Demo booking", preview: "Website preview" };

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
      <PageHeader title="Leads" description="Callback, demo and website-preview requests from the marketing site. Every request records explicit consent to be contacted; use the details only to respond." />
      <Card>
        {!data ? <LoadingRows /> : data.items.length === 0 ? <div className="p-6"><EmptyState icon={<Inbox />} title="No requests yet" /></div> : (
          <Table>
            <THead><tr><TH>Received</TH><TH>Type</TH><TH>Contact</TH><TH>Pharmacy</TH><TH>Details</TH><TH>Status</TH><TH><span className="sr-only">Actions</span></TH></tr></THead>
            <TBody>
              {data.items.map((l) => (
                <TR key={l.id}>
                  <TD className="whitespace-nowrap text-xs">{formatIST(l.createdAt)}</TD>
                  <TD className="whitespace-nowrap text-xs">{SOURCE_LABEL[l.source ?? "contact"] ?? l.source}<p className="text-muted-foreground">{l.preferredLanguage === "hi" ? "Hindi" : l.preferredLanguage === "en" ? "English" : ""}</p></TD>
                  <TD><p className="font-medium">{l.name}</p><p className="text-xs">{l.phone}</p>{l.email && <p className="text-xs text-muted-foreground">{l.email}</p>}</TD>
                  <TD className="text-xs">{l.pharmacyName ?? "—"}<p className="text-muted-foreground">{[l.city, l.district, l.pharmacyType ? TENANT_TYPE_LABELS[l.pharmacyType].en : null].filter(Boolean).join(" · ")}</p></TD>
                  <TD className="max-w-80 text-xs">
                    {l.details?.theme && (
                      <p className="flex items-center gap-1.5">
                        Design: {l.details.theme}
                        {l.details.color && <span className="inline-block size-3 rounded-full ring-1 ring-black/10" style={{ background: l.details.color }} title={l.details.color} />}
                      </p>
                    )}
                    <p className="text-muted-foreground">{l.message ?? (l.details?.theme ? "" : "—")}</p>
                    {l.consentAt && <p className="text-muted-foreground">Consent {formatIST(l.consentAt)}</p>}
                  </TD>
                  <TD><Select className="h-8 w-32" aria-label="Lead status" value={l.status} onChange={(e) => setStatus(l, e.target.value as Lead["status"])}><option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="CLOSED">Closed</option>{l.status === "CONVERTED" && <option value="CONVERTED">Converted</option>}</Select></TD>
                  <TD className="whitespace-nowrap">
                    {l.status === "CONVERTED" && l.details?.convertedTenantId ? (
                      <Link href={`/admin/pharmacies/${l.details.convertedTenantId}`} className="text-xs font-medium text-primary underline underline-offset-2">Open pharmacy</Link>
                    ) : (
                      <Link href={`/admin/pharmacies/new?lead=${l.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium hover:bg-muted" data-testid="lead-convert"><Building2 className="size-3.5" /> Create pharmacy</Link>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
