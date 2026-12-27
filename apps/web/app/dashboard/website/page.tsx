"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { websiteSettingsSchema } from "@pharmasetu/shared";
import { ExternalLink, ImagePlus, Save, Search, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useSession } from "@/components/dashboard/session";
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Field, Input, PageHeader, Skeleton, Switch, Tabs, Textarea } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { safeColor } from "@/lib/utils";

type FormIn = z.input<typeof websiteSettingsSchema>;
type FormOut = z.output<typeof websiteSettingsSchema>;
interface WebsiteRes extends FormOut { coverImageUrl: string | null; publicUrl: string; isDemo: boolean; publishedAt: string | null }

export default function WebsitePage() {
  const { t, can, membership } = useSession();
  const { data, setData } = useFetch<WebsiteRes>(t("/website"));
  const manage = can("website.manage");
  const [lang, setLang] = useState("en");
  const [formErr, setFormErr] = useState<string | null>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const [coverBusy, setCoverBusy] = useState(false);

  const { register, handleSubmit, reset, control, formState, setError } = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(websiteSettingsSchema) });
  useEffect(() => {
    if (data) reset({ primaryColor: data.primaryColor, secondaryColor: data.secondaryColor, heroHeading: data.heroHeading ?? "", heroHeadingHi: data.heroHeadingHi ?? "", heroDescription: data.heroDescription ?? "", heroDescriptionHi: data.heroDescriptionHi ?? "", seoTitle: data.seoTitle ?? "", seoDescription: data.seoDescription ?? "", isPublished: data.isPublished, allowIndexing: data.allowIndexing });
  }, [data, reset]);
  const v = useWatch({ control });
  const e = formState.errors;

  const save = async (values: FormOut) => {
    setFormErr(null);
    try {
      const w = await api<WebsiteRes>(t("/website"), { method: "PUT", body: values });
      setData({ ...data!, ...w });
      toast.success("Website settings saved");
    } catch (x) {
      if (x instanceof ApiError) for (const [k, m] of Object.entries(x.fieldErrors ?? {})) setError(k as keyof FormIn, { message: String(Array.isArray(m) ? m[0] : m) });
      setFormErr(errorMessage(x));
    }
  };

  const uploadCover = async (f: File) => {
    const form = new FormData();
    form.append("file", f);
    setCoverBusy(true);
    try {
      const r = await api<{ coverImageUrl: string }>(t("/website/cover"), { form });
      setData({ ...data!, coverImageUrl: r.coverImageUrl });
      toast.success("Cover image updated");
    } catch (x) {
      toast.error(errorMessage(x));
    } finally {
      setCoverBusy(false);
      if (coverRef.current) coverRef.current.value = "";
    }
  };
  const removeCover = async () => {
    setCoverBusy(true);
    try {
      await api(t("/website/cover"), { method: "DELETE" });
      setData({ ...data!, coverImageUrl: null });
    } catch (x) {
      toast.error(errorMessage(x));
    } finally {
      setCoverBusy(false);
    }
  };

  if (!data) return <Skeleton className="h-96" />;
  const primary = safeColor(v.primaryColor, "#087F72");
  const secondary = safeColor(v.secondaryColor, "#123047");
  const heading = (lang === "hi" ? v.heroHeadingHi : v.heroHeading) || membership.tenantName;
  const desc = (lang === "hi" ? v.heroDescriptionHi : v.heroDescription) || (lang === "hi" ? "हमारी साप्ताहिक प्रकाशित दवा उपलब्धता सूची देखें।" : "Check our weekly published medicine availability list.");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website"
        description="Customise how your public pharmacy page looks."
        actions={<a href={data.publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted"><ExternalLink className="size-4" /> View live site</a>}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <form onSubmit={handleSubmit(save)} className="space-y-6" noValidate>
          {formErr && <Alert variant="danger">{formErr}</Alert>}
          <fieldset disabled={!manage} className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Visibility</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Controller control={control} name="isPublished" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} label="Public website is live" description="When off, your public page shows “not found”. Required disclosures will not be visible." />} />
                <Controller control={control} name="allowIndexing" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} disabled={data.isDemo} label="Allow search engines to index" description={data.isDemo ? "Demo pharmacies are always hidden from search engines." : "Adds your page to the sitemap and removes the noindex tag."} />} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Branding</CardTitle><CardDescription>Choose colours with good contrast against white text.</CardDescription></CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                {(["primaryColor", "secondaryColor"] as const).map((k) => (
                  <Field key={k} label={k === "primaryColor" ? "Primary colour" : "Secondary colour"} htmlFor={k} error={e[k]?.message}>
                    <div className="flex gap-2">
                      <Controller control={control} name={k} render={({ field }) => <input type="color" aria-label={`${k} picker`} className="h-10 w-12 cursor-pointer rounded-lg border bg-card p-1" value={safeColor(field.value, "#087F72")} onChange={(ev) => field.onChange(ev.target.value)} />} />
                      <Input id={k} className="h-10 font-mono" {...register(k)} />
                    </div>
                  </Field>
                ))}
                <div className="sm:col-span-2">
                  <p className="mb-2 text-sm font-medium">Cover image</p>
                  <div className="flex items-center gap-3">
                    {data.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={data.coverImageUrl} alt="Cover" className="h-16 w-32 rounded-lg border object-cover" />
                    ) : <div className="grid h-16 w-32 place-items-center rounded-lg border border-dashed text-muted-foreground"><ImagePlus className="size-5" /></div>}
                    <input ref={coverRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(ev) => ev.target.files?.[0] && uploadCover(ev.target.files[0])} />
                    <Button type="button" variant="outline" size="sm" loading={coverBusy} onClick={() => coverRef.current?.click()}>Upload</Button>
                    {data.coverImageUrl && <Button type="button" variant="ghost" size="sm" onClick={removeCover} aria-label="Remove cover"><Trash2 /></Button>}
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Hero text</CardTitle><CardDescription>Do not make medical claims or promise cures, discounts or delivery times.</CardDescription></CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Field label="Heading (English)" htmlFor="hh" error={e.heroHeading?.message}><Input id="hh" className="h-10" {...register("heroHeading")} /></Field>
                <Field label="Heading (Hindi)" htmlFor="hhh" error={e.heroHeadingHi?.message}><Input id="hhh" lang="hi" className="h-10" {...register("heroHeadingHi")} /></Field>
                <Field label="Description (English)" htmlFor="hd" error={e.heroDescription?.message}><Textarea id="hd" rows={3} {...register("heroDescription")} /></Field>
                <Field label="Description (Hindi)" htmlFor="hdh" error={e.heroDescriptionHi?.message}><Textarea id="hdh" lang="hi" rows={3} {...register("heroDescriptionHi")} /></Field>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Search appearance</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Field label="SEO title" htmlFor="st" error={e.seoTitle?.message} hint={`${(v.seoTitle ?? "").length}/70`}><Input id="st" className="h-10" maxLength={70} {...register("seoTitle")} /></Field>
                <Field label="SEO description" htmlFor="sd" error={e.seoDescription?.message} hint={`${(v.seoDescription ?? "").length}/170`}><Textarea id="sd" rows={2} maxLength={170} {...register("seoDescription")} /></Field>
                <div className="rounded-lg border p-3 text-sm">
                  <p className="flex items-center gap-1 text-xs text-muted-foreground"><Search className="size-3" /> Search result preview</p>
                  <p className="mt-1 truncate text-[#1a0dab] dark:text-[#8ab4f8]">{v.seoTitle || `${membership.tenantName} — Medicine availability`}</p>
                  <p className="truncate text-xs text-success-fg">{data.publicUrl}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{v.seoDescription || desc}</p>
                </div>
              </CardContent>
            </Card>
          </fieldset>
          {manage && <div className="flex justify-end"><Button type="submit" loading={formState.isSubmitting} data-testid="save-website"><Save /> Save website</Button></div>}
        </form>

        <div className="space-y-3 xl:sticky xl:top-20 xl:self-start">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Live preview</p>
            <Tabs value={lang} onChange={setLang} tabs={[{ value: "en", label: "EN" }, { value: "hi", label: "हिं" }]} />
          </div>
          <div className="overflow-hidden rounded-xl border bg-white text-slate-900 shadow-sm" data-testid="website-preview">
            <div className="flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white" style={{ background: secondary }}>
              <span className="grid size-6 place-items-center rounded bg-white/20 text-xs">{membership.tenantName.slice(0, 1)}</span>
              {membership.tenantName}
            </div>
            <div className="relative px-5 py-8 text-white" style={{ background: data.coverImageUrl ? `linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.45)), url(${JSON.stringify(data.coverImageUrl)}) center/cover` : `linear-gradient(135deg, ${primary}, ${secondary})` }}>
              <p className="text-xl font-bold leading-tight" lang={lang}>{heading}</p>
              <p className="mt-2 text-sm opacity-90" lang={lang}>{desc}</p>
              <div className="mt-4 flex gap-2">
                <span className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold" style={{ color: primary }}>{lang === "hi" ? "दवा खोजें" : "Search medicines"}</span>
                <span className="rounded-md border border-white/60 px-3 py-1.5 text-xs">{lang === "hi" ? "कॉल करें" : "Call"}</span>
              </div>
            </div>
            <div className="space-y-2 p-4 text-xs">
              <div className="rounded-md bg-amber-50 p-2 text-amber-900">{lang === "hi" ? "उपलब्धता अंतिम प्रकाशित सूची पर आधारित है। कृपया खरीदने से पहले पुष्टि करें।" : "Availability is based on the last published list. Please confirm before visiting."}</div>
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center justify-between rounded-md border p-2">
                  <div><div className="h-2.5 w-28 rounded bg-slate-200" /><div className="mt-1 h-2 w-20 rounded bg-slate-100" /></div>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ background: primary }}>{lang === "hi" ? "उपलब्ध" : "In stock"}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Preview updates as you type. Changes go live when you save.</p>
        </div>
      </div>
    </div>
  );
}
