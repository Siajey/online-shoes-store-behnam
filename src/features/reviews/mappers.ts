import type { MyReviewDto, ReviewDto, ReviewsPageDto } from "./dto";
import { RATINGS, toRating } from "./reviews";
import type { MyReviewState, Rating, Review, ReviewsPage, ReviewSummary } from "./types";

export function toReview(dto: ReviewDto): Review {
  return {
    id: dto.id,
    rating: toRating(dto.rating),
    comment: dto.comment?.trim() || null,
    authorName: dto.authorName?.trim() || null,
    verifiedPurchase: dto.isVerifiedPurchase,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    reply: dto.reply ? { text: dto.reply.text, repliedAt: dto.reply.repliedAt } : null,
  };
}

function toSummary(dto: ReviewsPageDto["summary"]): ReviewSummary {
  const distribution = Object.fromEntries(
    RATINGS.map((n) => [n, Number(dto.distribution?.[String(n)] ?? 0)]),
  ) as Record<Rating, number>;
  return { count: dto.count, average: dto.average, distribution };
}

export function toReviewsPage(dto: ReviewsPageDto): ReviewsPage {
  return {
    summary: toSummary(dto.summary),
    items: dto.items.map(toReview),
    nextCursor: dto.nextCursor ?? null,
  };
}

export function toMyReview(dto: MyReviewDto): MyReviewState {
  return { canReview: dto.canReview, review: dto.review ? toReview(dto.review) : null };
}
