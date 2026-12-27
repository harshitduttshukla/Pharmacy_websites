"use client";

import { formatIST } from "@pharmasetu/shared";
import { Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin/admin-shell";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Badge, Button, Card, ConfirmDialog, Input, PageHeader, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useDebounced, useFetch } from "@/lib/hooks";

interface U { id: string; email: string; name: string; isPlatformAdmin: boolean; isDemo: boolean; status: "ACTIVE" | "DISABLED"; lastLoginAt: string | null; memberships: { tenant: string; slug: string; role: string; status: string }[] }

export default function AdminUsers() {
  const me = useAdmin();
  const [q, setQ] = useState("");
  const dq = useDebounced(q);
  const { data, reload } = useFetch<{ items: U[] }>(`/api/admin/users${dq ? `?q=${encodeURIComponent(dq)}` : ""}`);
  const [target, setTarget] = useState<U | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await api(`/api/admin/users/${target.id}/${target.status === "ACTIVE" ? "disable" : "enable"}`, { method: "POST" });
      toast.success(target.status === "ACTIVE" ? "User disabled and signed out" : "User enabled");
      setTarget(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Users" description="All accounts. Disabling a user revokes their sessions immediately." />
      <Card className="overflow-hidden">
        <div className="border-b p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="h-10 pl-9" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
          </div>
        </div>
        {!data ? <LoadingRows /> : (
          <Table>
            <THead><tr><TH>User</TH><TH>Pharmacies</TH><TH>Status</TH><TH>Last sign-in</TH><TH /></tr></THead>
            <TBody>
              {data.items.map((u) => (
                <TR key={u.id}>
                  <TD><p className="font-medium">{u.name} {u.isPlatformAdmin && <Badge variant="navy">Admin</Badge>} {u.isDemo && <Badge variant="warning">Demo</Badge>}</p><p className="text-xs text-muted-foreground">{u.email}</p></TD>
                  <TD className="text-xs">{u.memberships.length ? u.memberships.map((m) => <p key={m.slug}>{m.tenant} · {m.role.toLowerCase()}{m.status !== "ACTIVE" ? ` (${m.status.toLowerCase()})` : ""}</p>) : "—"}</TD>
                  <TD><Badge variant={u.status === "ACTIVE" ? "success" : "danger"}>{u.status.toLowerCase()}</Badge></TD>
                  <TD className="text-xs">{u.lastLoginAt ? formatIST(u.lastLoginAt) : "Never"}</TD>
                  <TD className="text-right">{u.id !== me.user.id && <Button size="sm" variant="ghost" onClick={() => setTarget(u)}>{u.status === "ACTIVE" ? "Disable" : "Enable"}</Button>}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
      <ConfirmDialog open={!!target} onOpenChange={(o) => !o && setTarget(null)} title={`${target?.status === "ACTIVE" ? "Disable" : "Enable"} ${target?.email}?`} description={target?.status === "ACTIVE" ? "They will be signed out everywhere and cannot sign in until re-enabled." : "They will be able to sign in again."} confirmLabel={target?.status === "ACTIVE" ? "Disable" : "Enable"} destructive={target?.status === "ACTIVE"} loading={busy} onConfirm={toggle} />
    </div>
  );
}
