import { Badge } from "@/components/ui/badge";
import { reviewsCopy as t } from "../copy";
import { formatReviewDate } from "../reviews";
import type { Review } from "../types";
import { RatingStars } from "./rating-stars";

/** یک نظر: ستاره، متن، نویسنده، تاریخ، نشان خریدار و پاسخ فروشگاه. */
export function ReviewCard({ review: r }: { review: Review }) {
  return (
    <article className="rounded-card bg-surface flex flex-col gap-3 p-5">
      <RatingStars value={r.rating} />
      {r.comment && <p className="text-fg-secondary text-sm leading-8">{r.comment}</p>}
      <div className="text-fg-muted flex flex-wrap items-center gap-3 text-xs">
        <span>{r.authorName || t.anonymous}</span>
        <time dateTime={r.createdAt}>{formatReviewDate(r.createdAt)}</time>
        {r.verifiedPurchase && (
          <Badge variant="success" size="sm">
            {t.verified}
          </Badge>
        )}
      </div>
      {r.reply && (
        <div className="bg-surface-2 flex flex-col gap-1 rounded-2xl p-4 text-sm leading-7">
          <p className="text-fg font-medium">{t.storeReply}</p>
          <p className="text-fg-secondary">{r.reply.text}</p>
          <time dateTime={r.reply.repliedAt} className="text-fg-muted text-xs">
            {formatReviewDate(r.reply.repliedAt)}
          </time>
        </div>
      )}
    </article>
  );
}

export function ReviewList({ reviews }: { reviews: readonly Review[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {reviews.map((r) => (
        <li key={r.id}>
          <ReviewCard review={r} />
        </li>
      ))}
    </ul>
  );
}
