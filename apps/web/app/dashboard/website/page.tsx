"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MAX_GALLERY_IMAGES, THEME_KEYS, THEME_LABELS, websiteSettingsSchema, type GalleryImage, type ThemeKey } from "@pharmasetu/shared";
import { Check, ExternalLink, ImagePlus, Monitor, RefreshCw, Save, Search, Smartphone, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useSession } from "@/components/dashboard/session";
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Field, Input, PageHeader, Skeleton, Switch, Tabs, Textarea } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { cn, safeColor } from "@/lib/utils";

type FormIn = z.input<typeof websiteSettingsSchema>;
type FormOut = z.output<typeof websiteSettingsSchema>;
interface WebsiteRes extends FormOut {
  coverImageUrl: string | null;
  publicUrl: string;
  isDemo: boolean;
  publishedAt: string | null;
  gallery: GalleryImage[];
  tenantType?: string;
}

const THEME_INFO: Record<ThemeKey, { blurb: string; best: string }> = {
  classic: { blurb: "Warm cream pages, a framed store photo and list-style medicine cards.", best: "Neighbourhood medical stores" },
  modern: { blurb: "Rounded cards, category tiles and product rails with large packaging images.", best: "Busy retail and chain-style stores" },
  premium: { blurb: "Full-width store photo, serif headings and an editorial, spacious layout.", best: "Wellness stores and premium pharmacies" },
  hospital: { blurb: "Compact, table-first layout with the price disclosure one click away.", best: "Hospital and institutional pharmacies" },
};

const PALETTES: { name: string; primary: string; secondary: string }[] = [
  { name: "Ghat teal", primary: "#0E5A52", secondary: "#1F2D2A" },
  { name: "Clinic blue", primary: "#1D4ED8", secondary: "#0F172A" },
  { name: "Leaf green", primary: "#15803D", secondary: "#14261B" },
  { name: "Maroon", primary: "#9F1239", secondary: "#2A1418" },
  { name: "Indigo", primary: "#4338CA", secondary: "#1E1B4B" },
  { name: "Slate", primary: "#0F766E", secondary: "#334155" },
];

export default function WebsitePage() {
  const { t, can, membership } = useSession();
  const { data, setData } = useFetch<WebsiteRes>(t("/website"));
  const manage = can("website.manage");
  const [lang, setLang] = useState("en");
  const [formErr, setFormErr] = useState<string | null>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const [coverBusy, setCoverBusy] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [frameKey, setFrameKey] = useState(0);

  const { register, handleSubmit, reset, control, formState, setError, setValue } = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(websiteSettingsSchema) });
  useEffect(() => {
    if (data)
      reset({
        theme: data.theme ?? "classic",
        tagline: data.tagline ?? "",
        taglineHi: data.taglineHi ?? "",
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        heroHeading: data.heroHeading ?? "",
        heroHeadingHi: data.heroHeadingHi ?? "",
        heroDescription: data.heroDescription ?? "",
        heroDescriptionHi: data.heroDescriptionHi ?? "",
        seoTitle: data.seoTitle ?? "",
        seoDescription: data.seoDescription ?? "",
        isPublished: data.isPublished,
        allowIndexing: data.allowIndexing,
      });
  }, [data, reset]);
  const v = useWatch({ control });
  const e = formState.errors;

  const save = async (values: FormOut) => {
    setFormErr(null);
    try {
      const w = await api<WebsiteRes>(t("/website"), { method: "PUT", body: values });
      setData({ ...data!, ...w });
      setFrameKey((k) => k + 1);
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
      setFrameKey((k) => k + 1);
      toast.success("Store photo updated");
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
      setFrameKey((k) => k + 1);
    } catch (x) {
      toast.error(errorMessage(x));
    } finally {
      setCoverBusy(false);
    }
  };

  if (!data) return <Skeleton className="h-96" />;
  const theme = (v.theme ?? "classic") as ThemeKey;
  const savedTheme = (data.theme ?? "classic") as ThemeKey;
  const sitePath = (() => {
    try {
      return new URL(data.publicUrl).pathname;
    } catch {
      return data.publicUrl;
    }
  })();
  const previewSrc = `${sitePath}${theme !== savedTheme ? `?theme=${theme}` : ""}`;
  const desc = (lang === "hi" ? v.heroDescriptionHi : v.heroDescription) || (lang === "hi" ? "हमारी साप्ताहिक प्रकाशित दवा उपलब्धता सूची देखें।" : "Check our weekly published medicine availability list.");
  const dirty = formState.isDirty;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website"
        description="Choose a design, add store photos and customise how your public pharmacy website looks."
        actions={<a href={data.publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-medium hover:bg-muted"><ExternalLink className="size-4" /> View live site</a>}
      />
      <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <form onSubmit={handleSubmit(save)} className="min-w-0 space-y-6" noValidate>
          {formErr && <Alert variant="danger">{formErr}</Alert>}
          <fieldset disabled={!manage} className="min-w-0 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Website design</CardTitle>
                <CardDescription>All four designs use the same information: licences, pharmacist, store photos and your published stock. Switching is instant and reversible.</CardDescription>
              </CardHeader>
              <CardContent>
                <Controller
                  control={control}
                  name="theme"
                  render={({ field }) => (
                    <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Website design">
                      {THEME_KEYS.map((k) => {
                        const on = field.value === k;
                        return (
                          <button
                            key={k}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => field.onChange(k)}
                            className={cn("group overflow-hidden rounded-xl border text-left transition", on ? "border-primary ring-2 ring-primary/30" : "hover:border-foreground/30")}
                            data-testid={`theme-option-${k}`}
                          >
                            <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={`/images/pharmasetu/themes/${k}.webp`} alt="" loading="lazy" className="h-full w-full object-cover object-top transition group-hover:scale-[1.02]" />
                              {on && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>}
                              {savedTheme === k && <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-medium text-white">Live now</span>}
                            </div>
                            <div className="p-3">
                              <p className="text-sm font-semibold">{THEME_LABELS[k].en}</p>
                              <p className="mt-0.5 text-xs text-muted-foreground">{THEME_INFO[k].blurb}</p>
                              <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">Good for: {THEME_INFO[k].best}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
                {theme !== savedTheme && (
                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200" data-testid="theme-unsaved">
                    Previewing <strong>{THEME_LABELS[theme].en}</strong>. Visitors still see {THEME_LABELS[savedTheme].en} until you save.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Visibility</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Controller control={control} name="isPublished" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} label="Public website is live" description="When off, your public page shows “not found”. Required disclosures will not be visible." />} />
                <Controller control={control} name="allowIndexing" render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} disabled={data.isDemo} label="Allow search engines to index" description={data.isDemo ? "Demo pharmacies are always hidden from search engines." : "Adds your page to the sitemap and removes the noindex tag."} />} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Brand and store photo</CardTitle><CardDescription>Choose colours with good contrast against white text. Logo is managed in Pharmacy profile.</CardDescription></CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <p className="mb-2 text-sm font-medium">Colour presets</p>
                  <div className="flex flex-wrap gap-2">
                    {PALETTES.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          setValue("primaryColor", p.primary, { shouldDirty: true });
                          setValue("secondaryColor", p.secondary, { shouldDirty: true });
                        }}
                        className={cn("inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium hover:bg-muted", v.primaryColor?.toLowerCase() === p.primary.toLowerCase() && "border-primary bg-muted")}
                      >
                        <span className="flex"><span className="size-4 rounded-full border border-white" style={{ background: p.primary }} /><span className="-ml-1.5 size-4 rounded-full border border-white" style={{ background: p.secondary }} /></span>
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {(["primaryColor", "secondaryColor"] as const).map((k) => (
                    <Field key={k} label={k === "primaryColor" ? "Primary colour" : "Secondary colour"} htmlFor={k} error={e[k]?.message}>
                      <div className="flex gap-2">
                        <Controller control={control} name={k} render={({ field }) => <input type="color" aria-label={`${k} picker`} className="h-10 w-12 cursor-pointer rounded-lg border bg-card p-1" value={safeColor(field.value, "#087F72")} onChange={(ev) => field.onChange(ev.target.value)} />} />
                        <Input id={k} className="h-10 font-mono" {...register(k)} />
                      </div>
                    </Field>
                  ))}
                  <Field label="Tagline (English)" htmlFor="tg" error={e.tagline?.message} hint={`${(v.tagline ?? "").length}/90`}><Input id="tg" className="h-10" maxLength={90} placeholder="Medicines and everyday healthcare · Varanasi" {...register("tagline")} /></Field>
                  <Field label="Tagline (Hindi)" htmlFor="tgh" error={e.taglineHi?.message} hint={`${(v.taglineHi ?? "").length}/90`}><Input id="tgh" lang="hi" className="h-10" maxLength={90} {...register("taglineHi")} /></Field>
                </div>
                <div>
                  <p className="mb-1 text-sm font-medium">Main store photo</p>
                  <p className="mb-2 text-xs text-muted-foreground">A wide photo of your shop front or counter. Shown in the hero of every design. JPG, PNG or WebP.</p>
                  <div className="flex items-center gap-3">
                    {data.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={data.coverImageUrl} alt="Store" className="h-20 w-36 rounded-lg border object-cover" />
                    ) : <div className="grid h-20 w-36 place-items-center rounded-lg border border-dashed text-muted-foreground"><ImagePlus className="size-5" /></div>}
                    <input ref={coverRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(ev) => ev.target.files?.[0] && uploadCover(ev.target.files[0])} data-testid="cover-file" />
                    <Button type="button" variant="outline" size="sm" loading={coverBusy} onClick={() => coverRef.current?.click()}>Upload</Button>
                    {data.coverImageUrl && <Button type="button" variant="ghost" size="sm" onClick={removeCover} aria-label="Remove store photo"><Trash2 /></Button>}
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
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1 text-xs text-muted-foreground"><Search className="size-3" /> Search result preview</p>
                    <Tabs value={lang} onChange={setLang} tabs={[{ value: "en", label: "EN" }, { value: "hi", label: "हिं" }]} />
                  </div>
                  <p className="mt-1 truncate text-[#1a0dab] dark:text-[#8ab4f8]">{v.seoTitle || `${membership.tenantName} — Licence, pharmacist & medicine stock`}</p>
                  <p className="truncate text-xs text-success-fg">{data.publicUrl}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground" lang={lang}>{v.seoDescription || desc}</p>
                </div>
              </CardContent>
            </Card>
          </fieldset>
          {manage && (
            <div className="sticky bottom-3 z-10 flex items-center justify-end gap-3 rounded-xl border bg-card/95 p-3 shadow-sm backdrop-blur">
              {dirty && <p className="mr-auto text-sm text-muted-foreground">You have unsaved changes.</p>}
              <Button type="submit" loading={formState.isSubmitting} data-testid="save-website"><Save /> Save website</Button>
            </div>
          )}
        </form>

        <div className="min-w-0 space-y-6">
          <div className="space-y-3 2xl:sticky 2xl:top-20">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">Preview · {THEME_LABELS[theme].en}</p>
              <div className="flex items-center gap-2">
                <Tabs
                  value={device}
                  onChange={(d) => setDevice(d as "desktop" | "mobile")}
                  tabs={[
                    { value: "desktop", label: <span className="inline-flex items-center gap-1"><Monitor className="size-3.5" /> Desktop</span> },
                    { value: "mobile", label: <span className="inline-flex items-center gap-1"><Smartphone className="size-3.5" /> Mobile</span> },
                  ]}
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => setFrameKey((k) => k + 1)} aria-label="Reload preview"><RefreshCw /></Button>
              </div>
            </div>
            <SitePreview key={`${previewSrc}-${frameKey}`} src={previewSrc} device={device} />
            <p className="text-xs text-muted-foreground">
              The preview is your real public website. Design choices show immediately; colour and text changes appear here after you save.
            </p>
          </div>
          <GalleryManager items={data.gallery ?? []} manage={manage} onChange={(gallery) => { setData({ ...data, gallery }); setFrameKey((k) => k + 1); }} />
        </div>
      </div>
    </div>
  );
}

/** Real public site in an iframe, scaled down so a 1280px-wide desktop layout fits the panel. */
function SitePreview({ src, device }: { src: string; device: "desktop" | "mobile" }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const vw = device === "desktop" ? 1280 : 390;
  const frameW = device === "desktop" ? w : Math.min(390, w);
  const scale = frameW / vw;
  const h = device === "desktop" ? 720 : 760;
  return (
    <div ref={box} className="overflow-hidden rounded-xl border bg-muted/40" data-testid="website-preview">
      <div className="flex items-center gap-1.5 border-b bg-card px-3 py-2">
        <span className="size-2.5 rounded-full bg-rose-300" /><span className="size-2.5 rounded-full bg-amber-300" /><span className="size-2.5 rounded-full bg-emerald-300" />
        <span className="ml-2 truncate rounded bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{src}</span>
      </div>
      <div className="mx-auto overflow-hidden bg-white" style={{ width: frameW, height: h * scale }}>
        <iframe
          title="Website preview"
          src={src}
          className="origin-top-left border-0"
          style={{ width: vw, height: h, transform: `scale(${scale})` }}
          loading="lazy"
          data-testid="website-preview-frame"
        />
      </div>
    </div>
  );
}

function GalleryManager({ items, manage, onChange }: { items: GalleryImage[]; manage: boolean; onChange: (g: GalleryImage[]) => void }) {
  const { t } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [captionHi, setCaptionHi] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const full = items.length >= MAX_GALLERY_IMAGES;

  const upload = async (f: File) => {
    const form = new FormData();
    if (caption) form.append("caption", caption);
    if (captionHi) form.append("captionHi", captionHi);
    form.append("file", f);
    setBusy("upload");
    try {
      const r = await api<{ gallery: GalleryImage[] }>(t("/website/gallery"), { form });
      onChange(r.gallery);
      setCaption("");
      setCaptionHi("");
      toast.success("Store photo added");
    } catch (x) {
      toast.error(errorMessage(x));
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };
  const saveCaption = async (g: GalleryImage, c: string, ch: string) => {
    if ((g.caption ?? "") === c && (g.captionHi ?? "") === ch) return;
    setBusy(g.id);
    try {
      const r = await api<{ gallery: GalleryImage[] }>(t(`/website/gallery/${g.id}`), { method: "PUT", body: { caption: c, captionHi: ch } });
      onChange(r.gallery);
      toast.success("Caption saved");
    } catch (x) {
      toast.error(errorMessage(x));
    } finally {
      setBusy(null);
    }
  };
  const remove = async (g: GalleryImage) => {
    setBusy(g.id);
    try {
      const r = await api<{ gallery: GalleryImage[] }>(t(`/website/gallery/${g.id}`), { method: "DELETE" });
      onChange(r.gallery);
    } catch (x) {
      toast.error(errorMessage(x));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card data-testid="gallery-manager">
      <CardHeader>
        <CardTitle>Store photos</CardTitle>
        <CardDescription>Up to {MAX_GALLERY_IMAGES} photos of your counter, shelves and shop front. Do not upload photos of customers, prescriptions or documents.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No store photos yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {items.map((g) => (
              <GalleryRow key={g.id} g={g} manage={manage} busy={busy === g.id} onSave={saveCaption} onRemove={remove} />
            ))}
          </ul>
        )}
        {manage && (
          <div className="rounded-lg border bg-muted/30 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Caption (English, optional)" htmlFor="gc"><Input id="gc" className="h-9" maxLength={90} value={caption} onChange={(ev) => setCaption(ev.target.value)} placeholder="Our counter" /></Field>
              <Field label="Caption (Hindi, optional)" htmlFor="gch"><Input id="gch" lang="hi" className="h-9" maxLength={90} value={captionHi} onChange={(ev) => setCaptionHi(ev.target.value)} /></Field>
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(ev) => ev.target.files?.[0] && upload(ev.target.files[0])} data-testid="gallery-file" />
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">{items.length} / {MAX_GALLERY_IMAGES} photos</p>
              <Button type="button" variant="outline" size="sm" loading={busy === "upload"} disabled={full} onClick={() => fileRef.current?.click()} data-testid="gallery-upload"><ImagePlus /> Add photo</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function GalleryRow({ g, manage, busy, onSave, onRemove }: { g: GalleryImage; manage: boolean; busy: boolean; onSave: (g: GalleryImage, c: string, ch: string) => void; onRemove: (g: GalleryImage) => void }) {
  const [c, setC] = useState(g.caption ?? "");
  const [ch, setCh] = useState(g.captionHi ?? "");
  return (
    <li className="overflow-hidden rounded-lg border bg-card" data-testid="gallery-item">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={g.url} alt={g.caption ?? "Store photo"} className="aspect-[16/10] w-full object-cover" loading="lazy" />
      <div className="space-y-2 p-2.5">
        <Input aria-label="Caption (English)" className="h-8 text-xs" maxLength={90} value={c} disabled={!manage} onChange={(ev) => setC(ev.target.value)} onBlur={() => onSave(g, c, ch)} placeholder="Caption" />
        <Input aria-label="Caption (Hindi)" lang="hi" className="h-8 text-xs" maxLength={90} value={ch} disabled={!manage} onChange={(ev) => setCh(ev.target.value)} onBlur={() => onSave(g, c, ch)} placeholder="कैप्शन" />
        {manage && (
          <Button type="button" variant="ghost" size="sm" className="w-full text-danger-fg" loading={busy} onClick={() => onRemove(g)} aria-label={`Remove photo ${g.caption ?? ""}`}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
    </li>
  );
}
