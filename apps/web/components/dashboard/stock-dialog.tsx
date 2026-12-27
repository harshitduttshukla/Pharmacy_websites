"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { Button, Dialog, Field, Input } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import type { MedicineDto } from "@/lib/types";

export function StockDialog({ m, open, onOpenChange, onDone }: { m: MedicineDto; open: boolean; onOpenChange: (o: boolean) => void; onDone: () => void }) {
  const { t } = useSession();
  const [mode, setMode] = useState<"SET" | "DELTA">("SET");
  const [qty, setQty] = useState(String(m.stockQuantity));
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode("SET");
      setQty(String(m.stockQuantity));
      setNote("");
      setErr(null);
    }
  }, [open, m.stockQuantity]);

  const n = Number(qty);
  const next = mode === "SET" ? n : m.stockQuantity + n;
  const valid = qty.trim() !== "" && Number.isInteger(n) && next >= 0;

  const submit = async () => {
    if (!valid) return setErr(next < 0 ? "Stock cannot go below zero" : "Enter a whole number");
    setBusy(true);
    try {
      await api(t(`/medicines/${m.id}/stock`), { body: { mode, quantity: n, note: note || undefined } });
      toast.success(`Stock updated to ${next}`, { description: "Remember to publish the weekly stock update for visitors to see it." });
      onOpenChange(false);
      onDone();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Adjust stock — ${m.brandName}`}
      description={`Current stock: ${m.stockQuantity}. Changes are logged in inventory history.`}
      size="sm"
      footer={<><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={submit} loading={busy} disabled={!valid}>Save stock</Button></>}
    >
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button type="button" size="sm" variant={mode === "SET" ? "default" : "outline"} onClick={() => { setMode("SET"); setQty(String(m.stockQuantity)); }}>Set exact quantity</Button>
          <Button type="button" size="sm" variant={mode === "DELTA" ? "default" : "outline"} onClick={() => { setMode("DELTA"); setQty("0"); }}>Add / subtract</Button>
        </div>
        <Field label={mode === "SET" ? "New stock quantity" : "Change (use − for decrease)"} htmlFor="stock-qty" error={err ?? undefined} hint={valid ? `Stock after change: ${next}` : undefined}>
          <Input id="stock-qty" className="h-10" type="number" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} autoFocus />
        </Field>
        <Field label="Note (optional)" htmlFor="stock-note">
          <Input id="stock-note" className="h-10" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Physical count correction" />
        </Field>
      </div>
    </Dialog>
  );
}
