"use client";

import { formatIST } from "@pharmasetu/shared";
import { Copy, KeyRound, UserMinus, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, Checkbox, ConfirmDialog, Dialog, Field, Input, PageHeader, Switch, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

interface StaffRow {
  membershipId: string;
  user: { id: string; name: string; email: string; lastLoginAt: string | null; isDemo: boolean };
  role: "OWNER" | "STAFF";
  status: "ACTIVE" | "REVOKED" | "INVITED";
  canPublish: boolean;
  canManagePriceLists: boolean;
  createdAt: string;
}

export default function StaffPage() {
  const { t, can, me } = useSession();
  const { data, reload } = useFetch<{ maxStaff: number; items: StaffRow[] }>(can("staff.manage") ? t("/staff") : null);
  const [invite, setInvite] = useState(false);
  const [revoke, setRevoke] = useState<StaffRow | null>(null);
  const [busy, setBusy] = useState(false);

  if (!can("staff.manage")) return <Alert variant="warning" title="No permission">Only the pharmacy owner can manage staff.</Alert>;

  const update = async (m: StaffRow, body: Record<string, unknown>, msg: string) => {
    setBusy(true);
    try {
      await api(t(`/staff/${m.membershipId}`), { method: "PUT", body });
      toast.success(msg);
      setRevoke(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const activeStaff = data?.items.filter((m) => m.role === "STAFF" && m.status === "ACTIVE").length ?? 0;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Staff"
        description={data ? `${activeStaff} active staff${data.maxStaff ? ` of ${data.maxStaff} allowed on your plan` : ""}.` : "People who can sign in to this pharmacy dashboard."}
        actions={<Button onClick={() => setInvite(true)} disabled={me.user.isDemo} title={me.user.isDemo ? "Disabled for demo accounts" : undefined}><UserPlus /> Add staff</Button>}
      />
      {me.user.isDemo && <Alert variant="info" className="mb-4">Adding staff is disabled for demo accounts. You can still change permissions of the demo staff member.</Alert>}
      <Card>
        {!data ? <LoadingRows /> : (
          <Table>
            <THead><tr><TH>Person</TH><TH>Role</TH><TH>Status</TH><TH>Can publish stock</TH><TH>Can manage price lists</TH><TH>Last sign-in</TH><TH /></tr></THead>
            <TBody>
              {data.items.map((m) => {
                const owner = m.role === "OWNER";
                const active = m.status === "ACTIVE";
                return (
                  <TR key={m.membershipId} data-testid="staff-row">
                    <TD><p className="font-medium">{m.user.name}</p><p className="text-xs text-muted-foreground">{m.user.email}</p></TD>
                    <TD><Badge variant={owner ? "navy" : "outline"}>{owner ? "Owner" : "Staff"}</Badge></TD>
                    <TD><Badge variant={active ? "success" : "muted"}>{m.status.toLowerCase()}</Badge></TD>
                    <TD>{owner ? <span className="text-xs text-muted-foreground">Always</span> : <Switch label="" checked={m.canPublish} disabled={!active || busy} onChange={(v) => update(m, { canPublish: v }, v ? "Publish permission granted" : "Publish permission removed")} id={`pub-${m.membershipId}`} />}</TD>
                    <TD>{owner ? <span className="text-xs text-muted-foreground">Always</span> : <Switch label="" checked={m.canManagePriceLists} disabled={!active || busy} onChange={(v) => update(m, { canManagePriceLists: v }, "Permission updated")} id={`pl-${m.membershipId}`} />}</TD>
                    <TD className="text-xs">{m.user.lastLoginAt ? formatIST(m.user.lastLoginAt) : "Never"}</TD>
                    <TD className="text-right">
                      {!owner && (active
                        ? <Button size="sm" variant="ghost" onClick={() => setRevoke(m)}><UserMinus /> Revoke</Button>
                        : <Button size="sm" variant="ghost" loading={busy} onClick={() => update(m, { status: "ACTIVE" }, "Access restored")}>Restore</Button>)}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
      <p className="mt-3 text-xs text-muted-foreground">Staff can add and edit medicines, import stock and prepare publications. Only the owner, or staff with “Can publish stock”, can confirm a public stock publication.</p>
      {invite && <InviteDialog onClose={() => setInvite(false)} onDone={reload} />}
      <ConfirmDialog open={!!revoke} onOpenChange={(o) => !o && setRevoke(null)} title={`Revoke access for ${revoke?.user.name}?`} description="They will be signed out and can no longer access this pharmacy. Their past activity remains in the audit log." confirmLabel="Revoke access" destructive loading={busy} onConfirm={async () => { if (revoke) await update(revoke, { status: "REVOKED" }, "Access revoked"); }} />
    </div>
  );
}

function InviteDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const { t } = useSession();
  const [f, setF] = useState({ name: "", email: "", canPublish: false, canManagePriceLists: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [temp, setTemp] = useState<string | null | undefined>(undefined);

  const submit = async () => {
    setBusy(true);
    setErr(null);
    setErrors({});
    try {
      const r = await api<{ temporaryPassword: string | null }>(t("/staff"), { body: f });
      setTemp(r.temporaryPassword);
      onDone();
    } catch (e) {
      if (e instanceof ApiError) setErrors(Object.fromEntries(Object.entries(e.fieldErrors ?? {}).map(([k, v]) => [k, String(Array.isArray(v) ? v[0] : v)])));
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (temp !== undefined) {
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()} title="Staff member added" size="sm" footer={<Button onClick={onClose}>Done</Button>}>
        {temp ? (
          <div className="space-y-3 text-sm">
            <p>Share these sign-in details privately with <strong>{f.name}</strong>. This password is shown only once.</p>
            <div className="flex items-center gap-2 rounded-lg bg-muted p-3 font-mono"><KeyRound className="size-4" /><span className="flex-1 break-all" data-testid="temp-password">{temp}</span><Button size="icon" variant="ghost" aria-label="Copy password" onClick={() => navigator.clipboard.writeText(temp).then(() => toast.success("Copied"))}><Copy /></Button></div>
            <p className="text-muted-foreground">Ask them to change it from Settings → Account after first sign-in.</p>
          </div>
        ) : <p className="text-sm">{f.email} already has a PharmaSetu account and can now sign in to this pharmacy with their existing password.</p>}
      </Dialog>
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()} title="Add staff member" footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={submit} loading={busy}><Users /> Add staff</Button></>}>
      <div className="space-y-3">
        {err && <Alert variant="danger">{err}</Alert>}
        <Field label="Full name" htmlFor="s-name" required error={errors.name}><Input id="s-name" className="h-10" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Email" htmlFor="s-email" required error={errors.email}><Input id="s-email" type="email" className="h-10" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Checkbox label="Allow this person to publish stock updates" checked={f.canPublish} onChange={(e) => setF({ ...f, canPublish: e.target.checked })} />
        <Checkbox label="Allow this person to manage price lists" checked={f.canManagePriceLists} onChange={(e) => setF({ ...f, canManagePriceLists: e.target.checked })} />
        <p className="text-xs text-muted-foreground">PharmaSetu does not send emails in this version — you will receive a one-time temporary password to share.</p>
      </div>
    </Dialog>
  );
}
