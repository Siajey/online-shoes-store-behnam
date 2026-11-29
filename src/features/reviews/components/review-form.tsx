"use client";

import { useId, useState, type FormEvent } from "react";
import { StarIcon } from "@/components/layout/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { reviewsCopy as t } from "../copy";
import {
  REVIEW_LIMITS,
  isRating,
  validateReview,
  type ReviewFieldErrors,
  type ReviewFormValues,
} from "../reviews";
import type { Rating } from "../types";

type Props = {
  /** مقدار اولیه برای ویرایش */
  initial?: { rating: Rating; comment: string; displayName: string };
  title?: string;
  submitLabel?: string;
  onSubmit: (values: ReviewFormValues) => Promise<{ ok: true } | { ok: false; message: string }>;
  onCancel?: () => void;
};

/** فرم ثبت و ویرایش نظر: ستاره، متن اختیاری و نام نمایشی اختیاری. اعتبارسنجی قبل از ارسال. */
export function ReviewForm({ initial, title, submitLabel, onSubmit, onCancel }: Props) {
  const [rating, setRating] = useState<number | null>(initial?.rating ?? null);
  const [comment, setComment] = useState(initial?.comment ?? "");
  const [displayName, setDisplayName] = useState(initial?.displayName ?? "");
  const [errors, setErrors] = useState<ReviewFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const commentId = useId();
  const commentMessageId = `${commentId}-message`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    const found = validateReview(
      { rating, comment, displayName },
      {
        rating: t.errors.rating,
        commentLong: t.errors.commentLong(toPersianDigits(REVIEW_LIMITS.commentMax)),
        displayNameLong: t.errors.displayNameLong(toPersianDigits(REVIEW_LIMITS.displayNameMax)),
      },
    );
    setErrors(found ?? {});
    setFormError(null);
    if (found || !isRating(rating)) return;
    setSubmitting(true);
    const result = await onSubmit({ rating, comment, displayName });
    setSubmitting(false);
    if (!result.ok) setFormError(result.message);
  }

  return (
    <form
      onSubmit={(e) => void submit(e)}
      noValidate
      className="rounded-card bg-surface flex flex-col gap-5 p-6"
    >
      <h3 className="text-lg font-medium">{title ?? t.writeTitle}</h3>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-fg-secondary mb-2 text-sm">{t.ratingField}</legend>
        <div role="radiogroup" aria-label={t.ratingField} className="flex gap-1">
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={t.ratingOption(toPersianDigits(n))}
              onClick={() => setRating(n)}
              className="focus-visible:outline-brand rounded-full p-1 focus-visible:outline-2"
            >
              <StarIcon
                fill={rating !== null && n <= rating ? "currentColor" : "none"}
                className={cn(
                  "size-8",
                  rating !== null && n <= rating ? "text-warn" : "text-fg-muted",
                )}
              />
            </button>
          ))}
        </div>
        {errors.rating && (
          <p role="alert" className="text-danger px-2 text-sm">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <Input
        label={t.displayNameField}
        value={displayName}
        maxLength={REVIEW_LIMITS.displayNameMax + 20}
        onChange={(e) => setDisplayName(e.target.value)}
        error={errors.displayName}
        hint={t.displayNameHint}
      />

      <div className="flex flex-col gap-2">
        <label htmlFor={commentId} className="text-fg-secondary text-sm">
          {t.commentField}
        </label>
        <textarea
          id={commentId}
          rows={5}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-invalid={errors.comment ? true : undefined}
          aria-describedby={commentMessageId}
          className={cn(
            "bg-surface-2 text-fg w-full resize-y rounded-3xl border px-5 py-4 text-base leading-8",
            "placeholder:text-fg-muted focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-2",
            errors.comment ? "border-danger" : "border-line",
          )}
        />
        <p
          id={commentMessageId}
          role={errors.comment ? "alert" : undefined}
          className={cn("px-2 text-sm", errors.comment ? "text-danger" : "text-fg-muted")}
        >
          {errors.comment ?? t.commentHint(toPersianDigits(REVIEW_LIMITS.commentMax))}
        </p>
      </div>

      {formError && (
        <p role="alert" className="text-danger text-sm">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={submitting}>
          {submitLabel ?? t.submit}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
      </div>
    </form>
  );
}
