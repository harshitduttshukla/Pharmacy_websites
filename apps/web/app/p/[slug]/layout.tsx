import { notFound } from "next/navigation";
import { getPharmacy } from "@/lib/pharmacy";

/** Each page renders its own themed shell (so a ?theme= design preview can change header and footer too). */
export default async function PharmacyLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await getPharmacy(slug))) notFound();
  return children;
}
