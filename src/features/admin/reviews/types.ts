import type { Rating } from "@/features/reviews/types";

export type AdminReview = {
  id: string;
  rating: Rating;
  comment: string | null;
  authorName: string | null;
  verifiedPurchase: boolean;
  createdAt: string;
  productId: string;
  userId: string;
  reply: { text: string; repliedAt: string } | null;
};

export type AdminReviewsPage = { items: AdminReview[]; nextCursor: string | null };

export type ReplyFilter = "all" | "with" | "without";

/** فیلترهای اعمال‌شده روی فهرست. productId فقط UUID معتبر است. */
export type AdminReviewFilter = {
  rating: Rating | null;
  reply: ReplyFilter;
  productId: string;
};
