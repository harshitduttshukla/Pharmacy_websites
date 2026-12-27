"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { leadSchema, TENANT_TYPES, type TenantType } from "@pharmasetu/shared";
import { CheckCircle2, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Alert, Field, Input, Select, Textarea } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import type { MarketingCopy } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";
import { btn } from "./ui";

type FormIn = z.input<typeof leadSchema>;
type FormOut = z.output<typeof leadSchema>;

export type LeadVariant = "callback" | "demo" | "preview";

export interface PreviewContext {
  storeName: string;
  city: string;
  theme: string;
  color: string;
  pharmacyType: TenantType;
}

/**
 * Lead form used for callback requests, demo bookings and preview requests.
 * The success state is shown only after the API answers 2xx — never optimistically.
 */
export function LeadForm({ f, lang, variant = "callback", preview, plan, className }: { f: MarketingCopy["forms"]; lang: Lang; variant?: LeadVariant; preview?: PreviewContext; plan?: string; className?: string }) {
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const isPreview = variant === "preview";
  const { register, handleSubmit, formState, setError } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      pharmacyName: "",
      city: "",
      district: "",
      pharmacyType: null,
      preferredLanguage: lang,
      message: plan ? `Interested in plan: ${plan}` : "",
      source: variant === "callback" ? "contact" : variant,
      website: "",
    },
  });
  const e = formState.errors;
  const consentErr = (e as Record<string, { message?: string } | undefined>).consent?.message;

  const submit = async (v: FormOut) => {
    setErr(null);
    const body: FormOut = isPreview && preview
      ? {
          ...v,
          pharmacyName: preview.storeName || null,
          city: preview.city || null,
          pharmacyType: preview.pharmacyType,
          details: { storeName: preview.storeName || null, city: preview.city || null, theme: preview.theme, color: preview.color },
        }
      : v;
    try {
      await api("/api/public/leads", { body });
      setDone(true);
    } catch (x) {
      if (x instanceof ApiError) for (const [k, m] of Object.entries(x.fieldErrors ?? {})) setError(k as keyof FormIn, { message: String(Array.isArray(m) ? m[0] : m) });
      setErr(x instanceof ApiError && x.status === 429 ? f.rateLimited : f.error);
    }
  };

  if (done)
    return (
      <div role="status" className="rounded-lg border border-forest/20 bg-accent p-6" data-testid="lead-success">
        <CheckCircle2 className="size-7 text-forest" aria-hidden />
        <p className="mt-3 text-lg font-semibold text-site-ink">{f.successTitle}</p>
        <p className="mt-1 text-sm text-site-muted">{f.successText}</p>
      </div>
    );

  const id = (k: string) => `${variant}-${k}`;
  return (
    <form onSubmit={handleSubmit(submit)} className={cn("relative grid gap-4 sm:grid-cols-2", className)} noValidate data-testid="contact-form">
      {err && (
        <Alert variant="danger" className="sm:col-span-2">
          {err}
        </Alert>
      )}
      <Field label={isPreview ? f.ownerName : f.name} htmlFor={id("name")} required error={e.name?.message}>
        <Input id={id("name")} className="h-11" autoComplete="name" {...register("name")} />
      </Field>
      <Field label={f.phone} htmlFor={id("phone")} required error={e.phone?.message}>
        <Input id={id("phone")} className="h-11" type="tel" inputMode="tel" autoComplete="tel" {...register("phone")} />
      </Field>
      <Field label={f.email} htmlFor={id("email")} error={e.email?.message}>
        <Input id={id("email")} className="h-11" type="email" autoComplete="email" {...register("email")} />
      </Field>
      {!isPreview && (
        <Field label={f.pharmacyName} htmlFor={id("pharmacyName")} error={e.pharmacyName?.message}>
          <Input id={id("pharmacyName")} className="h-11" autoComplete="organization" {...register("pharmacyName")} />
        </Field>
      )}
      {!isPreview && (
        <Field label={f.city} htmlFor={id("city")} error={e.city?.message}>
          <Input id={id("city")} className="h-11" autoComplete="address-level2" {...register("city")} />
        </Field>
      )}
      <Field label={f.district} htmlFor={id("district")} error={e.district?.message}>
        <Input id={id("district")} className="h-11" {...register("district")} />
      </Field>
      {!isPreview && (
        <Field label={f.pharmacyType} htmlFor={id("pharmacyType")}>
          <Select id={id("pharmacyType")} className="h-11" {...register("pharmacyType", { setValueAs: (v) => (v ? v : null) })}>
            <option value="">{f.choose}</option>
            {TENANT_TYPES.map((t) => (
              <option key={t} value={t}>
                {f.types[t]}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Field label={f.language} htmlFor={id("lang")}>
        <Select id={id("lang")} className="h-11" {...register("preferredLanguage", { setValueAs: (v) => (v ? v : null) })}>
          <option value="hi">{f.langs.hi}</option>
          <option value="en">{f.langs.en}</option>
        </Select>
      </Field>
      {!isPreview && (
        <Field label={f.message} htmlFor={id("message")} error={e.message?.message} className="sm:col-span-2">
          <Textarea id={id("message")} rows={3} {...register("message")} />
        </Field>
      )}
      {/* Honeypot — hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-site-ink">
          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[#075E45]" data-testid="lead-consent" {...register("consent")} aria-invalid={!!consentErr} />
          <span>{f.consent}</span>
        </label>
        {consentErr && <p className="mt-1 text-sm text-destructive">{consentErr}</p>}
        <p className="mt-2 text-xs text-site-muted">
          {f.privacy}{" "}
          <Link href="/privacy" className="font-medium text-forest underline underline-offset-2">
            {f.privacyLink}
          </Link>
        </p>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={formState.isSubmitting} className={btn("primary", "lg", "w-full sm:w-auto")} data-testid="contact-submit">
          <Send aria-hidden /> {formState.isSubmitting ? f.sending : variant === "demo" ? f.submitDemo : isPreview ? f.submitPreview : f.submit}
        </button>
      </div>
    </form>
  );
}
