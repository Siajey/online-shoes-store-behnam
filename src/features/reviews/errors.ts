import { apiCopy } from "@/lib/api/copy";
import { isApiRequestError } from "@/lib/api/errors";
import { reviewsCopy as t } from "./copy";

const MESSAGES: Record<string, string> = {
  REVIEW_ALREADY_EXISTS: t.errors.duplicate,
  REVIEW_PURCHASE_REQUIRED: t.errors.purchaseRequired,
  REVIEW_PRODUCT_NOT_FOUND: t.errors.productUnavailable,
  REVIEW_INVALID: t.errors.invalid,
  REVIEW_NOT_FOUND: t.errors.notFound,
  REVIEW_VERSION_CONFLICT: t.errors.conflict,
};

/** پیام فارسی برای خطای نظرها؛ کد ناشناخته پیام خود سرور یا پیام عمومی را می‌گیرد. */
export function reviewMessage(error: unknown, fallback: string = t.errors.generic): string {
  if (!isApiRequestError(error)) return apiCopy.unknown;
  return MESSAGES[error.code] ?? (error.message || fallback);
}

/** وضعیت نمایش‌داده‌شده کهنه است و باید دوباره از سرور خوانده شود. */
export function isStaleReviewError(error: unknown): boolean {
  return (
    isApiRequestError(error) &&
    ["REVIEW_ALREADY_EXISTS", "REVIEW_NOT_FOUND", "REVIEW_VERSION_CONFLICT"].includes(error.code)
  );
}
