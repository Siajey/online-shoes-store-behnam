/** شکل پاسخ‌های ادمین نظرات (docs: review.md بخش ۴). فقط mapper این را می‌خواند. */
export type AdminReviewDto = {
  id: string;
  rating: number;
  comment: string | null;
  authorName: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
  reply: { text: string; repliedAt: string; repliedBy?: string } | null;
  productId: string;
  userId: string;
};

export type AdminReviewsPageDto = { items: AdminReviewDto[]; nextCursor: string | null };

export type RecalculateDto = { products: number };
