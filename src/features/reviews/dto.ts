/** شکل پاسخ API نظرات (docs: review.md). فقط mapper این‌ها را می‌خواند. */
export type ReviewDto = {
  id: string;
  rating: number;
  comment: string | null;
  authorName: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
  reply: { text: string; repliedAt: string } | null;
};

export type ReviewsPageDto = {
  summary: {
    average: number;
    count: number;
    /** کلیدها "1" تا "5" */
    distribution: Record<string, number>;
  };
  items: ReviewDto[];
  nextCursor: string | null;
};

export type MyReviewDto = { canReview: boolean; review: ReviewDto | null };
