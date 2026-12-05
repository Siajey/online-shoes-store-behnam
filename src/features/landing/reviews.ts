import type { Review } from "@/features/reviews/types";

export type ShowcaseEntry = {
  product: { id: string; name: string; slug: string };
  review: Review;
};

/**
 * نظرهای شاخص برای صفحه‌ی اصلی: فقط نظر متنی با امتیاز ۴ و بالاتر.
 * اول بهترین نظر هر کالا می‌آید تا یک کالا همه‌ی کارت‌ها را پر نکند، بعد بقیه.
 */
export function pickShowcaseReviews(entries: readonly ShowcaseEntry[], max = 3): ShowcaseEntry[] {
  const good = entries
    .filter((e) => e.review.rating >= 4 && (e.review.comment?.trim().length ?? 0) > 0)
    .sort(
      (a, b) =>
        b.review.rating - a.review.rating ||
        Date.parse(b.review.createdAt) - Date.parse(a.review.createdAt),
    );
  const seen = new Set<string>();
  const firsts: ShowcaseEntry[] = [];
  const rest: ShowcaseEntry[] = [];
  for (const e of good) {
    if (seen.has(e.product.id)) rest.push(e);
    else {
      seen.add(e.product.id);
      firsts.push(e);
    }
  }
  return [...firsts, ...rest].slice(0, max);
}
