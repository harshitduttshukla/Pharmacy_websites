"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, isHospitalType, profileSchema, tenantSettingsSchema, type OpeningHours } from "@pharmasetu/shared";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useSession } from "@/components/dashboard/session";
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, Field, Input, PageHeader, Skeleton, Switch, Tabs, Textarea } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <SettingsInner />
    </Suspense>
  );
}

function SettingsInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const tab = sp.get("tab") ?? "profile";
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Settings" />
      <Tabs value={tab} onChange={(v) => router.replace(`/dashboard/settings?tab=${v}`)} tabs={[{ value: "profile", label: "Pharmacy profile" }, { value: "disclosure", label: "Disclosure & reminders" }, { value: "account", label: "My account" }]} />
      {tab === "profile" && <ProfileTab />}
      {tab === "disclosure" && <DisclosureTab />}
      {tab === "account" && <AccountTab />}
    </div>
  );
}

function applyFieldErrors<T extends Record<string, unknown>>(e: unknown, setError: (k: keyof T & string, v: { message: string }) => void) {
  if (e instanceof ApiError) for (const [k, m] of Object.entries(e.fieldErrors ?? {})) setError(k as keyof T & string, { message: String(Array.isArray(m) ? m[0] : m) });
}

// ── Profile ─────────────────────────────────────────────────────────────────
type ProfileIn = z.input<typeof profileSchema>;
type ProfileOut = z.output<typeof profileSchema>;
interface ProfileRes extends Record<string, unknown> { legalName: string; logoUrl: string | null; openingHours: OpeningHours | null; publicUrl: string }

function ProfileTab() {
  const { t, can, refreshMe } = useSession();
  const { data, setData } = useFetch<ProfileRes>(t("/profile"));
  const manage = can("profile.manage");
  const [err, setErr] = useState<string | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const [logoBusy, setLogoBusy] = useState(false);
  const { register, handleSubmit, reset, control, formState, setError } = useForm<ProfileIn, unknown, ProfileOut>({ resolver: zodResolver(profileSchema) });
  const hours = useFieldArray({ control, name: "openingHours" });

  useEffect(() => {
    if (!data) return;
    const s = (k: string) => (data[k] as string | null) ?? "";
    const existing = data.openingHours ?? [];
    reset({
      legalName: s("legalName"), licenceHolderName: s("licenceHolderName"), addressLine1: s("addressLine1"), addressLine2: s("addressLine2"), city: s("city"), district: s("district"),
      state: s("state") || "Uttar Pradesh", pincode: s("pincode"), phone: s("phone"), email: s("email"), whatsapp: s("whatsapp"), mapsUrl: s("mapsUrl"), about: s("about"), aboutHi: s("aboutHi"),
      openingHours: DAYS.map((day) => existing.find((h) => h.day === day) ?? { day, open: "09:00", close: "21:00", closed: false }),
    });
  }, [data, reset]);

  const save = async (v: ProfileOut) => {
    setErr(null);
    try {
      const p = await api<ProfileRes>(t("/profile"), { method: "PUT", body: { ...v, openingHours: v.openingHours.map((h) => (h.closed ? { ...h, open: null, close: null } : h)) } });
      setData({ ...data!, ...p });
      toast.success("Profile saved");
      void refreshMe();
    } catch (e) {
      applyFieldErrors<ProfileIn>(e, setError);
      setErr(errorMessage(e));
    }
  };

  const uploadLogo = async (f: File) => {
    const form = new FormData();
    form.append("file", f);
    setLogoBusy(true);
    try {
      const r = await api<{ logoUrl: string }>(t("/profile/logo"), { form });
      setData({ ...data!, logoUrl: r.logoUrl });
      toast.success("Logo updated");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLogoBusy(false);
      if (logoRef.current) logoRef.current.value = "";
    }
  };
  const removeLogo = async () => {
    setLogoBusy(true);
    try {
      await api(t("/profile/logo"), { method: "DELETE" });
      setData({ ...data!, logoUrl: null });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLogoBusy(false);
    }
  };

  if (!data) return <Skeleton className="h-96" />;
  const e = formState.errors;

  return (
    <form onSubmit={handleSubmit(save)} className="space-y-6" noValidate>
      {err && <Alert variant="danger">{err}</Alert>}
      <fieldset disabled={!manage} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Pharmacy details</CardTitle><CardDescription>Shown on your public page. Use your business contact details — never a personal mobile number or home address.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 sm:col-span-2">
              {data.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={data.logoUrl} alt="Logo" className="size-16 rounded-lg border object-contain" />
              ) : <div className="grid size-16 place-items-center rounded-lg border border-dashed text-muted-foreground"><ImagePlus className="size-5" /></div>}
              <input ref={logoRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(ev) => ev.target.files?.[0] && uploadLogo(ev.target.files[0])} />
              <Button type="button" variant="outline" size="sm" loading={logoBusy} onClick={() => logoRef.current?.click()}>Upload logo</Button>
              {data.logoUrl && <Button type="button" variant="ghost" size="sm" onClick={removeLogo} aria-label="Remove logo"><Trash2 /></Button>}
            </div>
            <Field label="Pharmacy name" htmlFor="legalName" required error={e.legalName?.message}><Input id="legalName" className="h-10" {...register("legalName")} /></Field>
            <Field label="Licence holder / proprietor" htmlFor="licenceHolderName" required error={e.licenceHolderName?.message}><Input id="licenceHolderName" className="h-10" {...register("licenceHolderName")} /></Field>
            <Field label="Address line 1" htmlFor="addressLine1" required error={e.addressLine1?.message}><Input id="addressLine1" className="h-10" {...register("addressLine1")} /></Field>
            <Field label="Address line 2" htmlFor="addressLine2" error={e.addressLine2?.message}><Input id="addressLine2" className="h-10" {...register("addressLine2")} /></Field>
            <Field label="City" htmlFor="city" required error={e.city?.message}><Input id="city" className="h-10" {...register("city")} /></Field>
            <Field label="District" htmlFor="district" error={e.district?.message}><Input id="district" className="h-10" {...register("district")} /></Field>
            <Field label="State" htmlFor="state" required error={e.state?.message}><Input id="state" className="h-10" {...register("state")} /></Field>
            <Field label="PIN code" htmlFor="pincode" required error={e.pincode?.message}><Input id="pincode" className="h-10" inputMode="numeric" maxLength={6} {...register("pincode")} /></Field>
            <Field label="Pharmacy phone" htmlFor="phone" required error={e.phone?.message}><Input id="phone" className="h-10" type="tel" {...register("phone")} /></Field>
            <Field label="WhatsApp (business)" htmlFor="whatsapp" error={e.whatsapp?.message}><Input id="whatsapp" className="h-10" type="tel" {...register("whatsapp")} /></Field>
            <Field label="Email" htmlFor="email" error={e.email?.message}><Input id="email" className="h-10" type="email" {...register("email")} /></Field>
            <Field label="Google Maps link" htmlFor="mapsUrl" error={e.mapsUrl?.message} hint="Must start with https://"><Input id="mapsUrl" className="h-10" {...register("mapsUrl")} /></Field>
            <Field label="About (English)" htmlFor="about" error={e.about?.message}><Textarea id="about" rows={3} {...register("about")} /></Field>
            <Field label="About (Hindi)" htmlFor="aboutHi" error={e.aboutHi?.message}><Textarea id="aboutHi" lang="hi" rows={3} {...register("aboutHi")} /></Field>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Opening hours</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {hours.fields.map((f, i) => (
              <Controller
                key={f.id}
                control={control}
                name={`openingHours.${i}.closed`}
                render={({ field: closed }) => (
                  <div className="grid grid-cols-[60px_1fr_1fr_auto] items-center gap-3">
                    <span className="text-sm font-medium">{f.day}</span>
                    <Input type="time" aria-label={`${f.day} opens`} className="h-9" disabled={!!closed.value} {...register(`openingHours.${i}.open`)} />
                    <Input type="time" aria-label={`${f.day} closes`} className="h-9" disabled={!!closed.value} {...register(`openingHours.${i}.close`)} />
                    <Checkbox label="Closed" checked={!!closed.value} onChange={(ev) => closed.onChange(ev.target.checked)} />
                  </div>
                )}
              />
            ))}
          </CardContent>
        </Card>
      </fieldset>
      {manage && <div className="flex justify-end"><Button type="submit" loading={formState.isSubmitting}><Save /> Save profile</Button></div>}
    </form>
  );
}

// ── Disclosure settings ─────────────────────────────────────────────────────
type SetIn = z.input<typeof tenantSettingsSchema>;
type SetOut = z.output<typeof tenantSettingsSchema>;

function DisclosureTab() {
  const { t, can, membership } = useSession();
  const { data } = useFetch<SetOut & { tenantType: string }>(t("/settings"));
  const manage = can("settings.manage");
  const hospital = isHospitalType(membership.tenantType);
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, reset, control, formState, setError } = useForm<SetIn, unknown, SetOut>({ resolver: zodResolver(tenantSettingsSchema) });
  useEffect(() => {
    if (data) reset(data);
  }, [data, reset]);

  const save = async (v: SetOut) => {
    setErr(null);
    try {
      await api(t("/settings"), { method: "PUT", body: v });
      toast.success("Settings saved", { description: "Display options apply from your next stock publication." });
    } catch (e) {
      applyFieldErrors<SetIn>(e, setError);
      setErr(errorMessage(e));
    }
  };
  if (!data) return <Skeleton className="h-96" />;
  const e = formState.errors;

  return (
    <form onSubmit={handleSubmit(save)} className="space-y-6" noValidate>
      {err && <Alert variant="danger">{err}</Alert>}
      <fieldset disabled={!manage} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Publishing cycle</CardTitle><CardDescription>Your website shows a freshness warning when the last publication is older than the cycle.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Publish every (days)" htmlFor="cycle" error={e.publishCycleDays?.message}><Input id="cycle" type="number" min={1} max={31} className="h-10" {...register("publishCycleDays")} /></Field>
            <Field label="“Due soon” reminder (days before)" htmlFor="due" error={e.dueSoonDays?.message}><Input id="due" type="number" min={0} max={14} className="h-10" {...register("dueSoonDays")} /></Field>
            <Field label="Batch expiry alert (days)" htmlFor="exp" error={e.expiryAlertDays?.message}><Input id="exp" type="number" min={7} max={365} className="h-10" {...register("expiryAlertDays")} /></Field>
            <Field label="Licence expiry alert (days)" htmlFor="lexp" error={e.licenceExpiryAlertDays?.message}><Input id="lexp" type="number" min={7} max={365} className="h-10" {...register("licenceExpiryAlertDays")} /></Field>
            <div className="sm:col-span-2"><Controller control={control} name="remindersEnabled" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} label="In-app reminders" description="Notifications for due/overdue publications and upcoming expiries." />} /></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Public display options</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Controller control={control} name="showStockQuantity" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} label="Show exact stock quantity" description="Off: visitors only see In stock / Low stock / Out of stock." />} />
            <Controller control={control} name="showSellingPrice" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} label="Show selling price alongside MRP" />} />
            <Controller control={control} name="hospitalDisclosureEnabled" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} disabled={!hospital} label="Hospital price disclosure (PTR / PTC)" description={hospital ? "Publishes PTR and PTC columns for medicines and devices." : "Available only for hospital and inpatient pharmacies."} />} />
          </CardContent>
        </Card>
      </fieldset>
      {manage && <div className="flex justify-end"><Button type="submit" loading={formState.isSubmitting}><Save /> Save settings</Button></div>}
    </form>
  );
}

// ── Account ─────────────────────────────────────────────────────────────────
type PwIn = z.input<typeof changePasswordSchema> & { confirm: string };

function AccountTab() {
  const { me } = useSession();
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState, reset, setError } = useForm<PwIn>({ resolver: zodResolver(changePasswordSchema.extend({ confirm: changePasswordSchema.shape.newPassword }).refine((v) => v.confirm === v.newPassword, { path: ["confirm"], message: "Passwords do not match" })) });
  const e = formState.errors;
  const save = async (v: PwIn) => {
    setErr(null);
    try {
      await api("/api/auth/change-password", { body: { currentPassword: v.currentPassword, newPassword: v.newPassword } });
      toast.success("Password changed. Other devices have been signed out.");
      reset({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (x) {
      if (x instanceof ApiError && x.fieldErrors?.currentPassword) setError("currentPassword", { message: "Current password is incorrect" });
      setErr(errorMessage(x));
    }
  };
  return (
    <Card>
      <CardHeader><CardTitle>{me.user.name}</CardTitle><CardDescription>{me.user.email}</CardDescription></CardHeader>
      <CardContent>
        {me.user.isDemo ? <Alert variant="info">Password changes are disabled for shared demo accounts.</Alert> : (
          <form onSubmit={handleSubmit(save)} className="max-w-md space-y-4" noValidate>
            {err && <Alert variant="danger">{err}</Alert>}
            <Field label="Current password" htmlFor="cp" error={e.currentPassword?.message}><Input id="cp" type="password" autoComplete="current-password" className="h-10" {...register("currentPassword")} /></Field>
            <Field label="New password" htmlFor="np" error={e.newPassword?.message} hint="At least 10 characters with upper and lower case letters and a number"><Input id="np" type="password" autoComplete="new-password" className="h-10" {...register("newPassword")} /></Field>
            <Field label="Confirm new password" htmlFor="cnp" error={e.confirm?.message}><Input id="cnp" type="password" autoComplete="new-password" className="h-10" {...register("confirm")} /></Field>
            <Button type="submit" loading={formState.isSubmitting}>Change password</Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
