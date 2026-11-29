import { toPersianDigits } from "@/lib/format";
import { reviewsCopy as t } from "../copy";
import { RatingStars } from "./rating-stars";

/**
 * خط امتیاز کنار عنوان محصول؛ لینک به بخش نظرها.
 * مقدار از meta.rating خود محصول می‌آید و درخواست جداگانه‌ای نمی‌زند.
 */
export function ProductRating({ rating }: { rating?: { average: number; count: number } }) {
  if (!rating || rating.count === 0) {
    return (
      <a href="#reviews" className="text-fg-muted text-sm hover:underline">
        {t.noReviewsYet}
      </a>
    );
  }
  return (
    <a href="#reviews" className="text-fg-secondary inline-flex items-center gap-2 text-sm">
      <RatingStars value={rating.average} />
      <span>
        {toPersianDigits(rating.average.toFixed(1))} {t.outOfFive}
      </span>
      <span className="text-fg-muted">· {t.countText(toPersianDigits(rating.count))}</span>
    </a>
  );
}
