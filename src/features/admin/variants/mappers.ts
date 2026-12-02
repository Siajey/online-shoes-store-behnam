import type { AdminVariantDto } from "./dto";
import type { AdminVariant } from "./types";

export const toAdminVariant = (d: AdminVariantDto): AdminVariant => ({
  id: d.id,
  source: d.source,
  isManual: d.isManual ?? d.source === "manual",
  productId: d.productId ?? null,
  sku: d.sku,
  title: d.title,
  price: d.price,
  stock: d.stock,
  isActive: d.isActive,
  attributes: (d.attributes ?? []).map((a) => ({ name: a.name, value: a.value })),
  override: d.override ?? null,
});
