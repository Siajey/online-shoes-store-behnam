import { isApiRequestError } from "@/lib/api/errors";
import { adminReviewsCopy as t } from "./copy";

const CODES: Record<string, string> = {
  REVIEW_NOT_FOUND: t.errors.notFound,
  REVIEW_REPLY_NOT_FOUND: t.errors.replyNotFound,
  REVIEW_INVALID: t.errors.invalid,
};

export function adminReviewError(error: unknown, fallback: string = t.errors.generic): string {
  if (!isApiRequestError(error)) return fallback;
  return CODES[error.code] ?? (error.message || fallback);
}

/** ردیف نمایش‌داده‌شده کهنه است و فهرست باید دوباره خوانده شود. */
export function isStaleAdminReviewError(error: unknown): boolean {
  return (
    isApiRequestError(error) &&
    (error.code === "REVIEW_NOT_FOUND" || error.code === "REVIEW_REPLY_NOT_FOUND")
  );
}
