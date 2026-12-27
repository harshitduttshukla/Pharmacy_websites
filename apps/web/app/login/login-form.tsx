"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput, type MeResponse } from "@pharmasetu/shared";
import { Building2, Hospital, KeyRound, ShieldCheck, UserCog } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Logo } from "@/components/marketing/logo";
import { Alert, Button, Card, Field, Input } from "@/components/ui";
import { api, ApiError } from "@/lib/api";

const DEMO = [
  { key: "owner", label: "Retail pharmacy owner", email: "owner@aarogya.example", password: "DemoOwner@2026!", icon: Building2 },
  { key: "staff", label: "Pharmacy staff", email: "staff@aarogya.example", password: "DemoStaff@2026!", icon: UserCog },
  { key: "hospital", label: "Hospital pharmacy owner", email: "owner@citycare.example", password: "DemoHospital@2026!", icon: Hospital },
  { key: "admin", label: "Platform super admin", email: "admin@pharmasetu.example", password: "DemoAdmin@2026!", icon: ShieldCheck },
];

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGINS === "true";
  const showAdmin = process.env.NEXT_PUBLIC_SHOW_ADMIN_DEMO_LOGIN === "true";
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  async function onSubmit(values: LoginInput) {
    setError(null);
    try {
      const me = await api<MeResponse>("/api/auth/login", { method: "POST", body: values });
      const next = params.get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      if (me.user.isPlatformAdmin) router.replace(safeNext?.startsWith("/admin") ? safeNext : "/admin");
      else router.replace(safeNext?.startsWith("/dashboard") ? safeNext : "/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not sign in. Please try again.");
    }
  }

  function useDemo(email: string, password: string) {
    form.setValue("email", email);
    form.setValue("password", password);
    void form.handleSubmit(onSubmit)();
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex"><Logo /></Link>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to PharmaSetu</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your pharmacy website, licences, pharmacists and weekly stock.</p>
          {params.get("expired") && <Alert variant="warning" className="mt-6" title="Your session has expired">Please sign in again.</Alert>}
          {error && <Alert variant="danger" className="mt-6">{error}</Alert>}
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <Field label="Email" htmlFor="email" error={form.formState.errors.email?.message}>
              <Input id="email" type="email" autoComplete="username" aria-invalid={Boolean(form.formState.errors.email)} {...form.register("email")} />
            </Field>
            <Field label="Password" htmlFor="password" error={form.formState.errors.password?.message}>
              <Input id="password" type="password" autoComplete="current-password" aria-invalid={Boolean(form.formState.errors.password)} {...form.register("password")} />
            </Field>
            <Button type="submit" className="w-full" size="lg" loading={form.formState.isSubmitting}>
              <KeyRound /> Sign in
            </Button>
          </form>

          {showDemo && (
            <div className="mt-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Demo accounts · fictional data</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {DEMO.filter((d) => d.key !== "admin" || showAdmin).map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => useDemo(d.email, d.password)}
                    disabled={form.formState.isSubmitting}
                    className="flex items-start gap-3 rounded-lg border bg-card p-3 text-left text-sm transition-colors hover:border-primary hover:bg-accent disabled:opacity-60"
                    data-testid={`demo-login-${d.key}`}
                  >
                    <d.icon className="mt-0.5 size-4 text-primary" />
                    <span>
                      <span className="block font-medium">{d.label}</span>
                      <span className="block text-xs text-muted-foreground">{d.email}</span>
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Demo accounts work only in development and demo environments and are disabled in production.</p>
            </div>
          )}
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-secondary lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(20,167,150,0.35),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <Card className="mb-8 max-w-md border-white/10 bg-white/5 p-5 text-white backdrop-blur">
            <p className="text-sm text-white/70">This week</p>
            <p className="mt-1 text-lg font-semibold">Publish your stock in three steps</p>
            <ol className="mt-3 space-y-1.5 text-sm text-white/85">
              <li>1. Import from your billing software or edit stock</li>
              <li>2. Preview exactly what the public will see</li>
              <li>3. Confirm — your website and QR update instantly</li>
            </ol>
          </Card>
          <p className="max-w-md text-2xl font-semibold leading-snug">Licence, pharmacist and medicine stock disclosure — one dashboard for your pharmacy.</p>
          <p className="mt-3 text-white/70">फार्मेसी लाइसेंस, फार्मासिस्ट और दवा स्टॉक की जानकारी — एक ही डैशबोर्ड से।</p>
        </div>
      </div>
    </div>
  );
}
