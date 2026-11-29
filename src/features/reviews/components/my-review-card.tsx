"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { reviewsCopy as t } from "../copy";
import type { Review } from "../types";
import { ReviewCard } from "./review-list";

type Props = {
  review: Review;
  onEdit: () => void;
  /** پیام خطا اگر حذف انجام نشد، وگرنه null */
  onDelete: () => Promise<string | null>;
};

/** نظر خود کاربر با دکمه‌ی ویرایش و حذف (حذف با تأیید). */
export function MyReviewCard({ review, onEdit, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setDeleting(true);
    setError(null);
    const message = await onDelete();
    setDeleting(false);
    if (message) setError(message);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-fg-secondary text-sm font-medium">{t.yourReview}</p>
      <ReviewCard review={review} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={onEdit} disabled={deleting}>
          {t.edit}
        </Button>
        {confirming ? (
          <span className="flex flex-wrap items-center gap-2 text-sm">
            <span>{t.removeConfirm}</span>
            <Button size="sm" variant="outline" onClick={() => void remove()} disabled={deleting}>
              {deleting ? t.removing : t.removeYes}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirming(false)}
              disabled={deleting}
            >
              {t.removeNo}
            </Button>
          </span>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            {t.remove}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
