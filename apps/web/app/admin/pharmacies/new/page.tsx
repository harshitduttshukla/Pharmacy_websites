"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isThemeKey, slugify, TENANT_TYPE_LABELS, TENANT_TYPES, tenantCreateSchema, THEME_KEYS, THEME_LABELS, type TenantType } from "@pharmasetu/shared";
import { ArrowLeft, Building2, Inbox } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Field, Input, PageHeader, Select } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

type FormIn = z.input<typeof tenantCreateSchema>;
type FormOut = z.output<typeof tenantCreateSchema>;

interface Lead { id: string; name: string; phone: string; email: string | null; pharmacyName: string | null; city: string | null; pharmacyType: TenantType | null; status: string; details: { storeName?: string | null; city?: string | null; theme?: string | null; color?: string | null } | null }

export default function NewPharmacyPage() {
  return (
    <Suspense>
      <NewPharmacy />
    </Suspense>
  );
}

function NewPharmacy() {
  const router = useRouter();
  const leadId = useSearchParams().get("lead");
  const { data: leads } = useFetch<{ items: Lead[] }>(leadId ? "/api/admin/leads" : null);
  const lead = leadId ? leads?.items.find((l) => l.id === leadId) : undefined;
  const { data: plans } = useFetch<{ items: { key: string; name: string; isActive: boolean }[] }>("/api/admin/plans");
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState, setValue, getValues, setError, reset } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(tenantCreateSchema),
    defaultValues: { name: "", slug: "", type: "RETAIL", city: "Lucknow", ownerName: "", ownerEmail: "", ownerPassword: "", planKey: "", theme: "classic" },
  });
  const e = formState.errors;
  // Prefill from a marketing lead (name, city, type and the design chosen in the website preview).
  useEffect(() => {
    if (!lead) return;
    const name = lead.pharmacyName || lead.details?.storeName || "";
    const theme = lead.details?.theme;
    const color = lead.details?.color;
    reset({
      name,
      slug: name ? slugify(name, 60) : "",
      type: lead.pharmacyType ?? "RETAIL",
      city: lead.city || lead.details?.city || "Lucknow",
      ownerName: lead.name,
      ownerEmail: lead.email ?? "",
      ownerPassword: "",
      planKey: "",
      theme: isThemeKey(theme) ? theme : "classic",
      primaryColor: color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : undefined,
      leadId: lead.id,
    });
  }, [lead, reset]);

  const submit = async (v: FormOut) => {
    setErr(null);
    try {
      const r = await api<{ id: string; ownerExisted: boolean }>("/api/admin/tenants", { body: { ...v, planKey: v.planKey || undefined, leadId: v.leadId || undefined } });
      toast.success("Pharmacy created", { description: r.ownerExisted ? "The owner email already had an account and was linked." : "Share the owner credentials securely." });
      router.push(`/admin/pharmacies/${r.id}`);
    } catch (x) {
      if (x instanceof ApiError) for (const [k, m] of Object.entries(x.fieldErrors ?? {})) setError(k as keyof FormIn, { message: String(Array.isArray(m) ? m[0] : m) });
      setErr(errorMessage(x));
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/admin/pharmacies" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Pharmacies</Link>
      <PageHeader title="New pharmacy" description="Creates the tenant, its owner account and an optional 30-day trial. The pharmacy starts in onboarding status." />
      <form onSubmit={handleSubmit(submit)} className="space-y-6" noValidate>
        {err && <Alert variant="danger">{err}</Alert>}
        {leadId && (
          <Alert variant={lead?.status === "CONVERTED" ? "warning" : "info"} icon={<Inbox className="size-4" />} title={lead ? `From lead: ${lead.name} · ${lead.phone}` : "Loading lead…"}>
            {lead?.status === "CONVERTED"
              ? "This lead has already been converted into a pharmacy."
              : "Details from the marketing-site request are filled in below. Check them with the pharmacy before creating the account. The lead's phone number is not published on the website."}
          </Alert>
        )}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="size-4" /> Pharmacy</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Pharmacy name" htmlFor="name" required error={e.name?.message}>
              <Input id="name" className="h-10" {...register("name", { onBlur: () => { if (!getValues("slug")) setValue("slug", slugify(getValues("name"), 60)); } })} />
            </Field>
            <Field label="Public URL slug" htmlFor="slug" required error={e.slug?.message} hint="/p/your-slug — lowercase letters, numbers, hyphens"><Input id="slug" className="h-10 font-mono" {...register("slug")} /></Field>
            <Field label="Pharmacy type" htmlFor="type" required error={e.type?.message}>
              <Select id="type" className="h-10" {...register("type")}>{TENANT_TYPES.map((t) => <option key={t} value={t}>{TENANT_TYPE_LABELS[t].en}</option>)}</Select>
            </Field>
            <Field label="City" htmlFor="city" error={e.city?.message}><Input id="city" className="h-10" {...register("city")} /></Field>
            <Field label="Website design" htmlFor="theme" hint="The owner can change this later in the dashboard">
              <Select id="theme" className="h-10" {...register("theme")}>{THEME_KEYS.map((k) => <option key={k} value={k}>{THEME_LABELS[k].en}</option>)}</Select>
            </Field>
            <Field label="Trial plan" htmlFor="planKey" hint="Optional 30-day trial">
              <Select id="planKey" className="h-10" {...register("planKey")}>
                <option value="">No subscription yet</option>
                {plans?.items.filter((p) => p.isActive).map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}
              </Select>
            </Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Owner account</CardTitle><CardDescription>If the email already exists, that user is linked as owner and the password below is ignored.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Owner name" htmlFor="ownerName" required error={e.ownerName?.message}><Input id="ownerName" className="h-10" {...register("ownerName")} /></Field>
            <Field label="Owner email" htmlFor="ownerEmail" required error={e.ownerEmail?.message}><Input id="ownerEmail" type="email" className="h-10" {...register("ownerEmail")} /></Field>
            <Field label="Initial password" htmlFor="ownerPassword" required error={e.ownerPassword?.message} hint="10+ chars, upper & lower case, number" className="sm:col-span-2"><Input id="ownerPassword" type="password" autoComplete="new-password" className="h-10" {...register("ownerPassword")} /></Field>
          </CardContent>
        </Card>
        <div className="flex justify-end gap-2">
          <Link href="/admin/pharmacies" className="inline-flex h-10 items-center rounded-lg border px-4 text-sm font-medium hover:bg-muted">Cancel</Link>
          <Button type="submit" loading={formState.isSubmitting}>Create pharmacy</Button>
        </div>
      </form>
    </div>
  );
}
