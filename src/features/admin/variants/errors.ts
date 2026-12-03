import { isApiRequestError } from "@/lib/api/errors";
import { variantsCopy as t } from "./copy";

export const isSkuTaken = (e: unknown): boolean =>
  isApiRequestError(e) && e.code === "VARIANT_SKU_ALREADY_EXISTS";

/** پیام فارسی بر اساس کد خطا؛ اگر کد ناشناخته بود پیام خود سرور یا متن پیش‌فرض. */
export function variantMessage(e: unknown, fallback: string): string {
  if (!isApiRequestError(e)) return fallback;
  return t.codes[e.code] ?? (e.message || fallback);
}
