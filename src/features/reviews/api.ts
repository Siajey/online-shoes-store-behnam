import { api } from "@/lib/api";
import type { MyReviewDto, ReviewDto, ReviewsPageDto } from "./dto";
import { toMyReview, toReview, toReviewsPage } from "./mappers";
import type { MyReviewState, Rating, Review, ReviewInput, ReviewsPage } from "./types";

export const REVIEWS_PAGE_SIZE = 10;

/** نوشتن (ثبت، ویرایش، حذف) CSRF می‌خواهد؛ خواندن فقط سشن. */
const withCsrf = { csrf: true } as const;

const productPath = (productId: string) => `/products/${encodeURIComponent(productId)}/reviews`;
const reviewPath = (id: string) => `/reviews/${encodeURIComponent(id)}`;

/** نظرهای عمومی یک کالا + خلاصه‌ی امتیاز. cursor را بدون تغییر به صفحه‌ی بعد بدهید. */
export async function listProductReviews(
  productId: string,
  opts: { rating?: Rating; cursor?: string | null } = {},
  signal?: AbortSignal,
): Promise<ReviewsPage> {
  const { data } = await api.get<ReviewsPageDto>(productPath(productId), {
    query: {
      pageSize: REVIEWS_PAGE_SIZE,
      nextCursor: opts.cursor || undefined,
      rating: opts.rating,
    },
    signal,
  });
  return toReviewsPage(data);
}

/** نظر خود کاربر برای این کالا و اینکه می‌تواند نظر بدهد یا نه (فقط کاربر وارد‌شده). */
export async function getMyReview(productId: string, signal?: AbortSignal): Promise<MyReviewState> {
  const { data } = await api.get<MyReviewDto>(`${productPath(productId)}/me`, { signal });
  return toMyReview(data);
}

export async function createReview(productId: string, input: ReviewInput): Promise<Review> {
  const { data } = await api.post<ReviewDto>(productPath(productId), { ...withCsrf, body: input });
  return toReview(data);
}

export async function editReview(id: string, input: ReviewInput): Promise<Review> {
  const { data } = await api.patch<ReviewDto>(reviewPath(id), { ...withCsrf, body: input });
  return toReview(data);
}

export async function deleteReview(id: string): Promise<void> {
  await api.delete(reviewPath(id), withCsrf);
}
