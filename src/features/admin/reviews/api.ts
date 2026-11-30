import { api } from "@/lib/api";
import type { AdminReviewDto, AdminReviewsPageDto, RecalculateDto } from "./dto";
import { toAdminReview, toAdminReviewsPage } from "./mappers";
import type { AdminReview, AdminReviewFilter, AdminReviewsPage } from "./types";
import { isUuid } from "./validation";

export const ADMIN_REVIEWS_PAGE_SIZE = 20;

const withCsrf = { csrf: true } as const;
const path = (id: string) => `/admin/reviews/${encodeURIComponent(id)}`;

/** فهرست نظرها با فیلتر. productId نامعتبر فرستاده نمی‌شود (سرور UUID می‌خواهد). */
export async function listAdminReviews(
  filter: AdminReviewFilter,
  cursor: string | null = null,
  signal?: AbortSignal,
): Promise<AdminReviewsPage> {
  const productId = filter.productId.trim();
  const { data } = await api.get<AdminReviewsPageDto>("/admin/reviews", {
    query: {
      pageSize: ADMIN_REVIEWS_PAGE_SIZE,
      nextCursor: cursor || undefined,
      rating: filter.rating ?? undefined,
      hasReply: filter.reply === "all" ? undefined : filter.reply === "with" ? "true" : "false",
      productId: isUuid(productId) ? productId : undefined,
    },
    signal,
  });
  return toAdminReviewsPage(data);
}

/** ثبت یا جایگزینی پاسخ؛ نظر به‌روز را برمی‌گرداند. */
export async function replyToReview(id: string, text: string): Promise<AdminReview> {
  const { data } = await api.put<AdminReviewDto>(`${path(id)}/reply`, {
    ...withCsrf,
    body: { text },
  });
  return toAdminReview(data);
}

export async function deleteReviewReply(id: string): Promise<AdminReview> {
  const { data } = await api.delete<AdminReviewDto>(`${path(id)}/reply`, withCsrf);
  return toAdminReview(data);
}

export async function deleteAdminReview(id: string): Promise<void> {
  await api.delete(path(id), withCsrf);
}

/** تعداد کالاهایی که امتیازشان دوباره محاسبه شد. */
export async function recalculateRatings(): Promise<number> {
  const { data } = await api.post<RecalculateDto>("/admin/reviews/recalculate-ratings", withCsrf);
  return data.products;
}
