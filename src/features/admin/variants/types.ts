export type VariantAttribute = { name: string; value: string };

export type AdminVariant = {
  id: string;
  source: string;
  isManual: boolean;
  productId: string | null;
  sku: string;
  title: string;
  price: number;
  stock: number;
  isActive: boolean;
  attributes: VariantAttribute[];
  override: { by: string; at: string } | null;
};

/** مقدارهای فرم (همه رشته‌اند تا کاربر آزادانه تایپ کند). */
export type VariantInput = {
  sku: string;
  title: string;
  price: string;
  stock: string;
  isActive: boolean;
  productId: string;
  attributes: VariantAttribute[];
};

/** فیلترها؛ رشته‌ی خالی یعنی «همه». */
export type VariantFilters = {
  q: string;
  source: "" | "manual" | "dasht";
  isActive: "" | "true" | "false";
  assigned: "" | "true" | "false";
  overridden: "" | "true" | "false";
};

export const EMPTY_FILTERS: VariantFilters = {
  q: "",
  source: "",
  isActive: "",
  assigned: "",
  overridden: "",
};

export const EMPTY_INPUT: VariantInput = {
  sku: "",
  title: "",
  price: "",
  stock: "",
  isActive: true,
  productId: "",
  attributes: [],
};

/** حذف فقط برای تنوع دستیِ بدون محصول مجاز است؛ بقیه باید غیرفعال شوند. */
export const canDelete = (v: Pick<AdminVariant, "isManual" | "productId">): boolean =>
  v.isManual && v.productId === null;
