"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { leadSchema, TENANT_TYPE_LABELS, TENANT_TYPES } from "@pharmasetu/shared";
import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Alert, Button, Field, Input, Select, Textarea } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import type { MarketingContent } from "@/lib/marketing-content";

type FormIn = z.input<typeof leadSchema>;
type FormOut = z.output<typeof leadSchema>;

export function ContactForm({ c, lang, plan }: { c: MarketingContent["contact"]; lang: Lang; plan?: string }) {
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { register, handleSubmit, formState, setError } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(leadSchema),
    defaultValues: { name: "", phone: "", email: "", pharmacyName: "", city: "", pharmacyType: null, message: plan ? `Interested in plan: ${plan}` : "", website: "" },
  });
  const e = formState.errors;

  const submit = async (v: FormOut) => {
    setErr(null);
    try {
      await api("/api/public/leads", { body: v });
      setDone(true);
    } catch (x) {
      if (x instanceof ApiError) for (const [k, m] of Object.entries(x.fieldErrors ?? {})) setError(k as keyof FormIn, { message: String(Array.isArray(m) ? m[0] : m) });
      setErr(x instanceof ApiError && x.status === 429 ? "Too many requests — please try again later." : errorMessage(x));
    }
  };

  if (done) return <Alert variant="success" icon={<CheckCircle2 />} title={c.success} />;

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2" noValidate data-testid="contact-form">
      {err && <Alert variant="danger" className="sm:col-span-2">{err}</Alert>}
      <Field label={c.name} htmlFor="name" required error={e.name?.message}><Input id="name" className="h-11" autoComplete="name" {...register("name")} /></Field>
      <Field label={c.phone} htmlFor="phone" required error={e.phone?.message}><Input id="phone" className="h-11" type="tel" autoComplete="tel" {...register("phone")} /></Field>
      <Field label={c.email} htmlFor="email" error={e.email?.message}><Input id="email" className="h-11" type="email" autoComplete="email" {...register("email")} /></Field>
      <Field label={c.pharmacyName} htmlFor="pharmacyName" error={e.pharmacyName?.message}><Input id="pharmacyName" className="h-11" {...register("pharmacyName")} /></Field>
      <Field label={c.city} htmlFor="city" error={e.city?.message}><Input id="city" className="h-11" {...register("city")} /></Field>
      <Field label={c.type} htmlFor="pharmacyType">
        <Select id="pharmacyType" className="h-11" {...register("pharmacyType", { setValueAs: (v) => (v ? v : null) })}>
          <option value="">{c.choose}</option>
          {TENANT_TYPES.map((t) => <option key={t} value={t}>{TENANT_TYPE_LABELS[t][lang]}</option>)}
        </Select>
      </Field>
      <Field label={c.message} htmlFor="message" error={e.message?.message} className="sm:col-span-2"><Textarea id="message" rows={4} {...register("message")} /></Field>
      {/* Honeypot — hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <div className="sm:col-span-2"><Button type="submit" size="lg" loading={formState.isSubmitting} data-testid="contact-submit"><Send /> {c.submit}</Button></div>
    </form>
  );
}
