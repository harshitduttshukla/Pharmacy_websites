"use client";

import { formatIST, REGULATORY_SOURCES, type ReadinessReport } from "@pharmasetu/shared";
import { CheckCircle2, Circle, ExternalLink, Info, MinusCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/dashboard/session";
import { LoadingRows } from "@/components/dashboard/widgets";
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, PageHeader, Progress } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export default function CompliancePage() {
  const { t, can } = useSession();
  const { data, setData } = useFetch<ReadinessReport>(t("/compliance"));
  const [busy, setBusy] = useState(false);

  const setCounter = async (confirmed: boolean) => {
    setBusy(true);
    try {
      setData(await api<ReadinessReport>(t("/compliance/counter-confirmation"), { body: { confirmed } }));
      toast.success(confirmed ? "Counter display confirmed" : "Confirmation withdrawn");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Disclosure Readiness" description="An informational checklist of the disclosure items PharmaSetu helps you publish." />
      <Alert variant="warning" icon={<Info />} title="This is not a certification">
        This checklist only tracks whether information has been entered and published in PharmaSetu. It is not legal advice, not a government approval, and does not guarantee compliance with any law or order. Check the latest requirements with your licensing authority.
      </Alert>

      {!data ? <Card><LoadingRows /></Card> : (
        <>
          <Card className="p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Readiness</p>
                <p className="text-3xl font-semibold tabular-nums" data-testid="readiness-percent">{data.percent}%</p>
              </div>
              <p className="text-sm text-muted-foreground">{data.completed} of {data.applicable} applicable items complete</p>
            </div>
            <Progress value={data.percent} className="mt-3" />
          </Card>

          <Card>
            <ul className="divide-y" data-testid="readiness-list">
              {data.items.map((i) => (
                <li key={i.key} className={cn("flex gap-3 p-4", !i.applicable && "opacity-60")} data-done={i.done}>
                  <span className="mt-0.5">
                    {!i.applicable ? <MinusCircle className="size-5 text-muted-foreground" /> : i.done ? <CheckCircle2 className="size-5 text-success-fg" /> : <Circle className="size-5 text-warning-fg" />}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium">{i.label} {!i.applicable && <Badge variant="muted" className="ml-1">Not applicable</Badge>}</p>
                    {i.labelHi && <p className="text-xs text-muted-foreground" lang="hi">{i.labelHi}</p>}
                    {i.description && <p className="mt-1 text-sm text-muted-foreground">{i.description}</p>}
                    {i.detail && <p className="mt-1 text-xs text-muted-foreground">{i.detail}</p>}
                  </div>
                  {i.applicable && !i.done && i.action && <Link href={i.action.href} className="self-center text-sm font-medium text-primary hover:underline">{i.action.label}</Link>}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Counter display confirmation</CardTitle>
              <CardDescription>Confirm that your website address or QR poster is physically displayed at your pharmacy counter. Only you can confirm this.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.counterDisplayConfirmedAt ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-sm text-success-fg"><CheckCircle2 className="size-4" /> Confirmed on {formatIST(data.counterDisplayConfirmedAt)}</p>
                  {can("profile.manage") && <Button variant="outline" size="sm" loading={busy} onClick={() => setCounter(false)}>Withdraw confirmation</Button>}
                </div>
              ) : can("profile.manage") ? (
                <CounterConfirm busy={busy} onConfirm={() => setCounter(true)} />
              ) : (
                <p className="text-sm text-muted-foreground">Not yet confirmed by the owner.</p>
              )}
              <Link href="/dashboard/qr-code" className="text-sm font-medium text-primary hover:underline">Download QR poster →</Link>
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader><CardTitle>Official sources</CardTitle><CardDescription>Read the primary documents. PharmaSetu summaries may not reflect the latest changes.</CardDescription></CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {REGULATORY_SOURCES.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">{s.label}{s.official ? "" : " (secondary source)"}<ExternalLink className="size-3" /></a></li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function CounterConfirm({ busy, onConfirm }: { busy: boolean; onConfirm: () => void }) {
  const [ack, setAck] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Checkbox checked={ack} onChange={(e) => setAck(e.target.checked)} label="I confirm the website URL / QR poster is displayed at the counter." data-testid="counter-ack" />
      <Button size="sm" disabled={!ack} loading={busy} onClick={onConfirm} data-testid="counter-confirm">Confirm</Button>
    </div>
  );
}
