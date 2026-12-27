"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { DOSAGE_FORMS, isHospitalType, ITEM_KIND_LABELS, ITEM_KINDS, medicineSchema } from "@pharmasetu/shared";
import { AlertTriangle, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useSession } from "@/components/dashboard/session";
import { Alert, Button, buttonVariants, Card, CardContent, CardDescription, CardHeader, CardTitle, Checkbox, Field, Input, Select } from "@/components/ui";
import { api, ApiError, errorMessage } from "@/lib/api";
import { useDebounced, useFetch } from "@/lib/hooks";
import type { Category, MedicineDto } from "@/lib/types";

type FormIn = z.input<typeof medicineSchema>;
type FormOut = z.output<typeof medicineSchema>;

const h = "h-10";

function toDefaults(m?: MedicineDto): FormIn {
  return {
    sku: m?.sku ?? "",
    brandName: m?.brandName ?? "",
    genericName: m?.genericName ?? "",
    manufacturer: m?.manufacturer ?? "",
    categoryId: m?.categoryId ?? "",
    kind: m?.kind ?? "MEDICINE",
    strength: m?.strength ?? "",
    dosageForm: (m?.dosageForm as FormIn["dosageForm"]) ?? null,
    packSize: m?.packSize ?? "",
    prescriptionRequired: m?.prescriptionRequired ?? false,
    mrp: m?.mrp ?? "",
    sellingPrice: m?.sellingPrice ?? "",
    purchasePrice: m?.purchasePrice ?? "",
    ptr: m?.ptr ?? "",
    ptc: m?.ptc ?? "",
    stockQuantity: m?.stockQuantity ?? 0,
    lowStockThreshold: m?.lowStockThreshold ?? 10,
    isPublic: m?.isPublic ?? true,
    batchNumber: m?.batchNumber ?? "",
    expiryDate: m?.expiryDate ?? "",
  };
}

export function MedicineForm({ medicine, onSaved }: { medicine?: MedicineDto; onSaved?: (m: MedicineDto) => void }) {
  const { t, membership } = useSession();
  const router = useRouter();
  const hospital = isHospitalType(membership.tenantType);
  const { data: cats } = useFetch<{ items: Category[] }>(t("/categories"));
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(medicineSchema), defaultValues: toDefaults(medicine) });
  const { register, handleSubmit, formState, setError, reset, control } = form;
  const errors = formState.errors;

  useEffect(() => {
    if (medicine) reset(toDefaults(medicine));
  }, [medicine, reset]);

  // live duplicate warning: same brand + strength + pack size
  const [brandName, strength, packSize] = useWatch({ control, name: ["brandName", "strength", "packSize"] });
  const dupKey = useDebounced(`${brandName ?? ""}|${strength ?? ""}|${packSize ?? ""}`, 400);
  const [dups, setDups] = useState<{ id: string; sku: string; brandName: string }[]>([]);
  useEffect(() => {
    const [b, s, p] = dupKey.split("|");
    if (!b || b.trim().length < 2) return setDups([]);
    const qs = new URLSearchParams({ brandName: b, ...(s ? { strength: s } : {}), ...(p ? { packSize: p } : {}), ...(medicine ? { excludeId: medicine.id } : {}) });
    let alive = true;
    api<{ items: { id: string; sku: string; brandName: string }[] }>(`${t("/medicines/duplicates")}?${qs}`)
      .then((r) => alive && setDups(r.items))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [dupKey, medicine, t]);

  const onSubmit = async (values: FormOut) => {
    setFormError(null);
    try {
      const saved = medicine
        ? await api<MedicineDto>(t(`/medicines/${medicine.id}`), { method: "PUT", body: values })
        : await api<MedicineDto>(t("/medicines"), { method: "POST", body: values });
      toast.success(medicine ? "Medicine updated" : "Medicine added", { description: "Changes appear publicly after the next stock publication." });
      if (onSaved) onSaved(saved);
      else router.push(`/dashboard/medicines/${saved.id}`);
    } catch (e) {
      if (e instanceof ApiError) {
        for (const [k, v] of Object.entries(e.fieldErrors ?? {})) setError(k as keyof FormIn, { message: Array.isArray(v) ? v[0] : String(v) });
        if (e.status === 409) setError("sku", { message: "This SKU already exists in your inventory" });
      }
      setFormError(errorMessage(e));
    }
  };

  const err = (k: keyof FormIn) => errors[k]?.message as string | undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate data-testid="medicine-form">
      {formError && <Alert variant="danger" title="Could not save">{formError}</Alert>}
      {dups.length > 0 && (
        <Alert variant="warning" icon={<AlertTriangle />} title="Possible duplicate">
          An item with the same brand, strength and pack size already exists:{" "}
          {dups.map((d, i) => (
            <span key={d.id}>{i > 0 && ", "}<Link className="font-semibold underline" href={`/dashboard/medicines/${d.id}`}>{d.brandName} ({d.sku})</Link></span>
          ))}
          . You can still save if this is a different product.
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Product details</CardTitle>
          <CardDescription>Only allow-listed fields (name, generic, manufacturer, form, strength, pack, MRP, availability) are ever published.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Brand / product name" htmlFor="brandName" required error={err("brandName")}>
            <Input id="brandName" className={h} aria-invalid={!!errors.brandName} {...register("brandName")} />
          </Field>
          <Field label="Generic name / composition" htmlFor="genericName" error={err("genericName")}>
            <Input id="genericName" className={h} {...register("genericName")} />
          </Field>
          <Field label="SKU / item code" htmlFor="sku" required error={err("sku")} hint="Unique code from your billing software">
            <Input id="sku" className={h} aria-invalid={!!errors.sku} {...register("sku")} />
          </Field>
          <Field label="Manufacturer" htmlFor="manufacturer" error={err("manufacturer")}>
            <Input id="manufacturer" className={h} {...register("manufacturer")} />
          </Field>
          <Field label="Category" htmlFor="categoryId">
            <Select id="categoryId" className={h} {...register("categoryId")}>
              <option value="">No category</option>
              {cats?.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Item type" htmlFor="kind">
            <Select id="kind" className={h} {...register("kind")}>
              {ITEM_KINDS.map((k) => <option key={k} value={k}>{ITEM_KIND_LABELS[k]}</option>)}
            </Select>
          </Field>
          <Field label="Strength" htmlFor="strength" error={err("strength")}>
            <Input id="strength" className={h} placeholder="e.g. 500 mg" {...register("strength")} />
          </Field>
          <Field label="Dosage form" htmlFor="dosageForm" error={err("dosageForm")}>
            <Select id="dosageForm" className={h} {...register("dosageForm", { setValueAs: (v) => (v ? v : null) })}>
              <option value="">Not specified</option>
              {DOSAGE_FORMS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </Field>
          <Field label="Pack size" htmlFor="packSize" error={err("packSize")}>
            <Input id="packSize" className={h} placeholder="e.g. Strip of 10" {...register("packSize")} />
          </Field>
          <div className="flex flex-col justify-end gap-3 sm:col-span-2 lg:col-span-3 sm:flex-row sm:gap-8">
            <Checkbox label="Prescription required (shows Rx notice publicly)" {...register("prescriptionRequired")} />
            <Checkbox label="Show on public website" {...register("isPublic")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
          <CardDescription>All amounts in ₹. Purchase price is private and never shown to visitors.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="MRP" htmlFor="mrp" required error={err("mrp")}>
            <Input id="mrp" className={h} inputMode="decimal" aria-invalid={!!errors.mrp} {...register("mrp")} />
          </Field>
          <Field label="Selling price" htmlFor="sellingPrice" error={err("sellingPrice")} hint="Cannot exceed MRP">
            <Input id="sellingPrice" className={h} inputMode="decimal" {...register("sellingPrice")} />
          </Field>
          <Field label="Purchase price (private)" htmlFor="purchasePrice" error={err("purchasePrice")}>
            <Input id="purchasePrice" className={h} inputMode="decimal" {...register("purchasePrice")} />
          </Field>
          {hospital && (
            <>
              <Field label="PTR (price to retailer)" htmlFor="ptr" error={err("ptr")} hint="Shown publicly only in hospital disclosure mode">
                <Input id="ptr" className={h} inputMode="decimal" {...register("ptr")} />
              </Field>
              <Field label="PTC (price to consumer)" htmlFor="ptc" error={err("ptc")}>
                <Input id="ptc" className={h} inputMode="decimal" {...register("ptc")} />
              </Field>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stock</CardTitle>
          <CardDescription>{medicine ? "Changing quantity here is recorded as an adjustment in inventory history." : "Opening stock is recorded as the initial inventory transaction."}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Stock quantity" htmlFor="stockQuantity" required error={err("stockQuantity")}>
            <Input id="stockQuantity" className={h} type="number" min={0} inputMode="numeric" {...register("stockQuantity")} />
          </Field>
          <Field label="Low-stock threshold" htmlFor="lowStockThreshold" error={err("lowStockThreshold")} hint="At or below this, shown as “Low stock”">
            <Input id="lowStockThreshold" className={h} type="number" min={0} {...register("lowStockThreshold")} />
          </Field>
          <Field label="Batch number" htmlFor="batchNumber" error={err("batchNumber")} hint="Internal only">
            <Input id="batchNumber" className={h} {...register("batchNumber")} />
          </Field>
          <Field label="Expiry date" htmlFor="expiryDate" error={err("expiryDate")} hint="Internal only">
            <Input id="expiryDate" className={h} type="date" {...register("expiryDate")} />
          </Field>
        </CardContent>
      </Card>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border">
        <Link href="/dashboard/medicines" className={buttonVariants({ variant: "outline" })}>Cancel</Link>
        <Button type="submit" loading={formState.isSubmitting} data-testid="save-medicine"><Save /> {medicine ? "Save changes" : "Add medicine"}</Button>
      </div>
    </form>
  );
}
