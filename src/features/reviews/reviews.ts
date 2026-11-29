import type { Rating, ReviewInput } from "./types";

export const REVIEW_LIMITS = { commentMax: 2000, displayNameMax: 40 } as const;

export const RATINGS: readonly Rating[] = [5, 4, 3, 2, 1];

export type ReviewFieldErrors = Partial<Record<"rating" | "comment" | "displayName", string>>;

export type ReviewFormValues = { rating: Rating; comment: string; displayName: string };

export function isRating(value: unknown): value is Rating {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

/** عدد دلخواه سرور را به ۱ تا ۵ می‌رساند (مقدار نامعتبر به نزدیک‌ترین حد). */
export function toRating(value: number): Rating {
  const n = Math.round(value);
  return (n < 1 ? 1 : n > 5 ? 5 : n) as Rating;
}

/** اعتبارسنجی فرم. اگر خطایی نبود null برمی‌گرداند. پیام‌ها از copy می‌آید. */
export function validateReview(
  input: { rating: number | null; comment: string; displayName: string },
  messages: { rating: string; commentLong: string; displayNameLong: string },
): ReviewFieldErrors | null {
  const errors: ReviewFieldErrors = {};
  if (!isRating(input.rating)) errors.rating = messages.rating;
  if (input.comment.trim().length > REVIEW_LIMITS.commentMax) errors.comment = messages.commentLong;
  if (input.displayName.trim().length > REVIEW_LIMITS.displayNameMax) {
    errors.displayName = messages.displayNameLong;
  }
  return Object.keys(errors).length > 0 ? errors : null;
}

/**
 * بدنه‌ی درخواست از روی فرم. ثبت: فیلد خالی فرستاده نمی‌شود.
 * ویرایش: فیلد خالی null می‌شود تا سرور آن را پاک کند.
 */
export function buildReviewInput(values: ReviewFormValues, mode: "create" | "edit"): ReviewInput {
  const comment = values.comment.trim();
  const displayName = values.displayName.trim();
  if (mode === "edit") {
    return { rating: values.rating, comment: comment || null, displayName: displayName || null };
  }
  return {
    rating: values.rating,
    ...(comment ? { comment } : {}),
    ...(displayName ? { displayName } : {}),
  };
}

/** نمایش تاریخ فارسی؛ مقدار نامعتبر رشته‌ی خالی می‌دهد. */
export function formatReviewDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "UTC" }).format(date);
}
