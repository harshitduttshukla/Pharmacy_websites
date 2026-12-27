// Client-side shapes of private dashboard API responses (public types live in @pharmasetu/shared).
import type { Availability, ItemKind } from "@pharmasetu/shared";

export interface Batch {
  id: string;
  batchNumber: string;
  expiryDate: string | null;
  quantity: number;
  purchasePrice: string | null;
  supplierName: string | null;
}

export interface MedicineDto {
  id: string;
  sku: string;
  slug: string;
  brandName: string;
  genericName: string | null;
  manufacturer: string | null;
  categoryId: string | null;
  category: { id: string; name: string; slug: string } | null;
  kind: ItemKind;
  strength: string | null;
  dosageForm: string | null;
  packSize: string | null;
  prescriptionRequired: boolean;
  mrp: string;
  sellingPrice: string | null;
  purchasePrice: string | null;
  ptr: string | null;
  ptc: string | null;
  stockQuantity: number;
  lowStockThreshold: number;
  availability: Availability;
  imageUrl: string | null;
  isPublic: boolean;
  archivedAt: string | null;
  batchNumber: string | null;
  expiryDate: string | null;
  batches: Batch[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  nameHi: string | null;
  slug: string;
  sortOrder: number;
  medicineCount: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface InventoryTxn {
  id: string;
  type: "INITIAL" | "ADJUSTMENT" | "IMPORT" | "BULK_UPDATE" | "CORRECTION";
  medicine: { brandName: string; sku: string } | null;
  medicineId: string;
  quantityBefore: number;
  quantityAfter: number;
  change: number;
  note: string | null;
  userName: string | null;
  createdAt: string;
}

export const TXN_LABELS: Record<InventoryTxn["type"], string> = {
  INITIAL: "Opening stock",
  ADJUSTMENT: "Adjustment",
  IMPORT: "Import",
  BULK_UPDATE: "Bulk update",
  CORRECTION: "Correction",
};
