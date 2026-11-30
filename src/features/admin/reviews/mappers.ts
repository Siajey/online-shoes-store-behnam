import { toRating } from "@/features/reviews/reviews";
import type { AdminReviewDto, AdminReviewsPageDto } from "./dto";
import type { AdminReview, AdminReviewsPage } from "./types";

export const toAdminReview = (d: AdminReviewDto): AdminReview => ({
  id: d.id,
  rating: toRating(d.rating),
  comment: d.comment?.trim() || null,
  authorName: d.authorName?.trim() || null,
  verifiedPurchase: d.isVerifiedPurchase === true,
  createdAt: d.createdAt,
  productId: d.productId,
  userId: d.userId,
  reply: d.reply ? { text: d.reply.text, repliedAt: d.reply.repliedAt } : null,
});

export const toAdminReviewsPage = (d: AdminReviewsPageDto): AdminReviewsPage => ({
  items: d.items.map(toAdminReview),
  nextCursor: d.nextCursor ?? null,
});
