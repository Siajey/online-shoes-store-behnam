import { toEnglishDigits } from "@/lib/format";
import type { VariantAttribute, VariantInput } from "./types";

export const MAX_SKU = 100;
export const MAX_TITLE = 255;
export const MAX_ATTRIBUTES = 20;
export const MAX_ATTR_NAME = 50;
export const MAX_ATTR_VALUE = 100;

export type FieldError = "required" | "tooLong" | "integer" | "attributes" | "exists";
export type VariantErrors = Partial<
  Record<"sku" | "title" | "price" | "stock" | "attributes", FieldError>
>;

export type VariantPayload = {
  sku: string;
  title: string;
  price: number;
  stock: number;
  isActive: boolean;
  attributes: VariantAttribute[];
};

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

function wholeNumber(text: string): number | null {
  const t = toEnglishDigits(text).replace(/[,٬\s]/g, "");
  return /^\d+$/.test(t) && Number.isSafeInteger(Number(t)) ? Number(t) : null;
}

export type Validation = { ok: true; value: VariantPayload } | { ok: false; errors: VariantErrors };

export function validateVariant(raw: VariantInput): Validation {
  const errors: VariantErrors = {};
  const sku = raw.sku.trim();
  const title = clean(raw.title);
  if (!sku) errors.sku = "required";
  else if (sku.length > MAX_SKU) errors.sku = "tooLong";
  if (!title) errors.title = "required";
  else if (title.length > MAX_TITLE) errors.title = "tooLong";

  const price = wholeNumber(raw.price);
  if (raw.price.trim() === "") errors.price = "required";
  else if (price === null) errors.price = "integer";
  const stock = wholeNumber(raw.stock);
  if (raw.stock.trim() === "") errors.stock = "required";
  else if (stock === null) errors.stock = "integer";

  const attributes = raw.attributes
    .map((a) => ({ name: clean(a.name), value: clean(a.value) }))
    // ردیف کاملاً خالی نادیده گرفته می‌شود.
    .filter((a) => a.name !== "" || a.value !== "");
  if (
    attributes.length > MAX_ATTRIBUTES ||
    attributes.some(
      (a) =>
        !a.name || !a.value || a.name.length > MAX_ATTR_NAME || a.value.length > MAX_ATTR_VALUE,
    )
  ) {
    errors.attributes = "attributes";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: { sku, title, price: price ?? 0, stock: stock ?? 0, isActive: raw.isActive, attributes },
  };
}

const sameAttributes = (a: readonly VariantAttribute[], b: readonly VariantAttribute[]) =>
  a.length === b.length && a.every((x, i) => x.name === b[i].name && x.value === b[i].value);

/**
 * فقط فیلدهایی که نسبت به تنوع فعلی تغییر کرده‌اند.
 * برای تنوع Dasht مهم است: فرستادن فیلد داده (حتی بدون تغییر) override دستی می‌سازد،
 * ولی اتصال به محصول به‌تنهایی نه.
 */
export function changedFields(
  current: {
    sku: string;
    title: string;
    price: number;
    stock: number;
    isActive: boolean;
    attributes: readonly VariantAttribute[];
  },
  next: VariantPayload,
): Partial<VariantPayload> {
  const patch: Partial<VariantPayload> = {};
  if (next.sku !== current.sku) patch.sku = next.sku;
  if (next.title !== current.title) patch.title = next.title;
  if (next.price !== current.price) patch.price = next.price;
  if (next.stock !== current.stock) patch.stock = next.stock;
  if (next.isActive !== current.isActive) patch.isActive = next.isActive;
  if (!sameAttributes(next.attributes, current.attributes)) patch.attributes = next.attributes;
  return patch;
}
