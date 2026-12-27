"use client";

import { TENANT_TYPES, type TenantType } from "@pharmasetu/shared";
import { ArrowLeft, ArrowRight, Check, Monitor, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Field, Input, Select } from "@/components/ui";
import type { Lang } from "@/lib/i18n";
import type { MarketingCopy } from "@/lib/marketing/content";
import { BRAND_COLORS, DESIGNS, type DesignKey } from "@/lib/marketing/designs";
import type { PagesCopy } from "@/lib/marketing/pages-content";
import { cn } from "@/lib/utils";
import { LeadForm } from "./lead-form";
import { ThemeFrame } from "./theme-frame";
import { btn } from "./ui";

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Website preview generator. Everything stays in the browser: no tenant, page or URL is created, so nothing
 * can be indexed. Only when the visitor asks for the website are their choices sent with a lead request.
 */
export function PreviewBuilder({ p, c, lang, initialDesign, startAtDetails }: { p: PagesCopy["createPreview"]; c: MarketingCopy; lang: Lang; initialDesign: DesignKey; startAtDetails?: boolean }) {
  const [storeName, setStoreName] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState<TenantType>(initialDesign === "hospital" ? "HOSPITAL" : "RETAIL");
  const [design, setDesign] = useState<DesignKey>(initialDesign);
  const [color, setColor] = useState(DESIGNS.find((d) => d.key === initialDesign)?.defaultColor ?? "#075E45");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [step, setStep] = useState<"build" | "details">(startAtDetails ? "details" : "build");
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step === "details") top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);

  const designDef = DESIGNS.find((d) => d.key === design)!;
  // Debounce typing so the preview frame reloads once the visitor pauses.
  const params = new URLSearchParams({ name: storeName.trim(), city: city.trim(), theme: design, color, type, lang }).toString();
  const [src, setSrc] = useState(`/preview-frame?${params}`);
  useEffect(() => {
    const id = setTimeout(() => setSrc(`/preview-frame?${params}`), 450);
    return () => clearTimeout(id);
  }, [params]);

  const preview = (
    <div className="rounded-lg bg-site-soft p-3 ring-1 ring-site-line sm:p-5" data-testid="live-preview">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200" data-testid="preview-temporary">
          <span aria-hidden className="size-1.5 rounded-full bg-amber-400" /> {c.previewLabel}
        </span>
        <div role="group" aria-label="Device" className="inline-flex rounded-md bg-white p-1 ring-1 ring-site-line">
          {(["desktop", "mobile"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              onClick={() => setDevice(d)}
              className={cn("inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition", device === d ? "bg-deep text-white" : "text-site-muted hover:text-site-ink")}
              data-testid={`device-${d}`}
            >
              {d === "desktop" ? <Monitor className="size-4" aria-hidden /> : <Smartphone className="size-4" aria-hidden />} {d === "desktop" ? p.desktop : p.mobile}
            </button>
          ))}
        </div>
      </div>
      <p className="mb-3 truncate text-sm text-site-ink" data-testid="preview-summary">
        <span className="font-semibold">{storeName.trim() || p.storePlaceholder}</span>
        {city.trim() && <span className="text-site-muted"> · {city.trim()}</span>}
        <span className="text-site-muted"> · {designDef.name[lang]}</span>
      </p>
      {device === "desktop" ? (
        <div className="overflow-hidden rounded-lg bg-white ring-1 ring-black/10">
          <div className="flex h-7 items-center gap-1.5 border-b border-black/5 bg-[#f3f5f1] px-3">
            <span className="size-2 rounded-full bg-[#e2e7e0]" />
            <span className="size-2 rounded-full bg-[#e2e7e0]" />
            <span className="size-2 rounded-full bg-[#e2e7e0]" />
          </div>
          <ThemeFrame src={src} device="desktop" title={`${p.summary}: ${storeName || "—"}`} />
        </div>
      ) : (
        <ThemeFrame src={src} device="mobile" title={`${p.summary}: ${storeName || "—"}`} />
      )}
      <p className="mt-3 text-center text-xs text-site-muted">{p.temporary}</p>
    </div>
  );

  if (step === "details")
    return (
      <div ref={top} className="grid scroll-mt-24 gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <button type="button" onClick={() => setStep("build")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> {p.back}
          </button>
          <h2 className="mt-5 text-2xl font-semibold text-site-ink sm:text-3xl">{p.formTitle}</h2>
          <p className="mt-2 text-site-muted">{p.formSub}</p>
          <dl className="mt-6 grid grid-cols-2 gap-3 rounded-lg bg-site-soft p-4 text-sm ring-1 ring-site-line">
            <div>
              <dt className="text-site-muted">{p.storeName}</dt>
              <dd className="font-semibold text-site-ink">{storeName || "—"}</dd>
            </div>
            <div>
              <dt className="text-site-muted">{p.city}</dt>
              <dd className="font-semibold text-site-ink">{city || "—"}</dd>
            </div>
            <div>
              <dt className="text-site-muted">{p.design}</dt>
              <dd className="font-semibold text-site-ink">{designDef.name[lang]}</dd>
            </div>
            <div>
              <dt className="text-site-muted">{p.color}</dt>
              <dd className="flex items-center gap-2 font-semibold text-site-ink">
                <span className="size-4 rounded-full ring-1 ring-black/10" style={{ background: color }} /> {color.toUpperCase()}
              </dd>
            </div>
          </dl>
          <div className="mt-8">
            <LeadForm f={c.forms} lang={lang} variant="preview" preview={{ storeName: storeName.trim(), city: city.trim(), theme: design, color: color.toUpperCase(), pharmacyType: type }} />
          </div>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">{preview}</div>
      </div>
    );

  return (
    <div ref={top} className="grid scroll-mt-24 gap-10 lg:grid-cols-[380px_1fr] lg:gap-12">
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          setStep("details");
        }}
        data-testid="preview-form"
      >
        <p className="text-xs font-semibold text-forest">1 · {p.step1}</p>
        <Field label={p.storeName} htmlFor="pv-name">
          <Input id="pv-name" className="h-11" maxLength={120} placeholder={p.storePlaceholder} value={storeName} onChange={(e) => setStoreName(e.target.value)} autoComplete="organization" />
        </Field>
        <Field label={p.city} htmlFor="pv-city">
          <Input id="pv-city" className="h-11" maxLength={80} placeholder={p.cityPlaceholder} value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" />
        </Field>
        <Field label={p.type} htmlFor="pv-type">
          <Select id="pv-type" className="h-11" value={type} onChange={(e) => setType(e.target.value as TenantType)}>
            {TENANT_TYPES.map((t) => (
              <option key={t} value={t}>
                {c.forms.types[t]}
              </option>
            ))}
          </Select>
        </Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-site-ink">{p.design}</legend>
          <div className="grid grid-cols-2 gap-2">
            {DESIGNS.map((d) => (
              <label key={d.key} className={cn("relative cursor-pointer rounded-lg p-3 text-sm ring-1 transition", design === d.key ? "bg-accent ring-2 ring-forest" : "bg-white ring-site-line hover:ring-forest/40")}>
                <input
                  type="radio"
                  name="design"
                  value={d.key}
                  checked={design === d.key}
                  onChange={() => {
                    setDesign(d.key);
                    setColor(d.defaultColor);
                  }}
                  className="sr-only"
                  data-testid={`design-${d.key}`}
                />
                <span className="block font-semibold text-site-ink">{d.name[lang]}</span>
                <span className="mt-0.5 block text-xs text-site-muted">{d.live ? c.liveLabel : c.previewLabel}</span>
                {design === d.key && <Check className="absolute right-2 top-2 size-4 text-forest" aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-site-ink">{p.color}</legend>
          <div className="flex flex-wrap items-center gap-2">
            {BRAND_COLORS.map((col) => (
              <label key={col.value} className="cursor-pointer" title={col.name[lang]}>
                <input type="radio" name="color" value={col.value} checked={color.toUpperCase() === col.value} onChange={() => setColor(col.value)} className="peer sr-only" />
                <span className="block size-9 rounded-full ring-2 ring-transparent ring-offset-2 peer-checked:ring-ink peer-focus-visible:ring-forest" style={{ background: col.value }} />
                <span className="sr-only">{col.name[lang]}</span>
              </label>
            ))}
            <label className="relative ml-1 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-white px-3 text-xs font-medium text-site-muted ring-1 ring-site-line">
              <input type="color" value={color} onChange={(e) => HEX.test(e.target.value) && setColor(e.target.value)} className="size-5 cursor-pointer rounded-full border-0 bg-transparent p-0" aria-label={p.color} />
              {color.toUpperCase()}
            </label>
          </div>
        </fieldset>
        <button type="submit" className={btn("primary", "lg", "w-full")} data-testid="preview-cta">
          {p.cta} <ArrowRight aria-hidden />
        </button>
      </form>
      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">{preview}</div>
    </div>
  );
}
