"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MedicineForm } from "@/components/dashboard/medicine-form";
import { useSession } from "@/components/dashboard/session";
import { Alert, PageHeader } from "@/components/ui";

export default function NewMedicinePage() {
  const { can } = useSession();
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard/medicines" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Medicines</Link>
      <PageHeader title="Add medicine" description="New items are saved privately. They become visible to the public after your next stock publication." />
      {can("medicines.write") ? <MedicineForm /> : <Alert variant="warning" title="No permission">Your role cannot add medicines.</Alert>}
    </div>
  );
}
