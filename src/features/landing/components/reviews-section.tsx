import Link from "next/link";
import { CheckIcon } from "@/features/orders/components/order-icons";
import { fetchProducts } from "@/features/products/api";
import { RatingStars } from "@/features/reviews/components/rating-stars";
import { listProductReviews } from "@/features/reviews/api";
import { formatBlogDate } from "@/features/blog/date";
import { landingCopy as t } from "../copy";
import { pickShowcaseReviews, type ShowcaseEntry } from "../reviews";

/** کارت نظرها؛ بدون نظر چیزی نشان نمی‌دهد. بدون وابستگی به سرور، برای تست جداست. */
export function ReviewsSectionView({ entries }: { entries: readonly ShowcaseEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="mx-auto w-full max-w-300 px-4 py-6 lg:px-8 lg:py-10"
    >
      <h2 id="reviews-title" className="text-2xl font-medium lg:text-[28px]">
        {t.reviewsTitle}
      </h2>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {entries.map(({ product, review }) => (
          <li key={review.id} className="min-w-0">
            <figure className="rounded-card bg-surface flex h-full flex-col gap-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <RatingStars value={review.rating} />
                <time dateTime={review.createdAt} className="text-fg-muted text-xs">
                  {formatBlogDate(review.createdAt)}
                </time>
              </div>
              <blockquote className="text-fg-secondary line-clamp-5 flex-1 text-sm leading-7">
                {review.comment}
              </blockquote>
              <figcaption className="border-line flex flex-col gap-1 border-t pt-4 text-sm">
                <span className="flex items-center gap-2 font-medium">
                  {review.authorName ?? t.reviewsAnonymous}
                  {review.verifiedPurchase && (
                    <span className="text-ok inline-flex items-center gap-1 text-xs font-normal">
                      <CheckIcon />
                      {t.reviewsVerified}
                    </span>
                  )}
                </span>
                <Link
                  href={`/products/${product.slug}`}
                  className="text-brand truncate text-xs hover:underline"
                >
                  {t.reviewsAbout(product.name)}
                </Link>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * نظر مشتریان برای صفحه‌ی اصلی. بک‌اند هنوز فهرست نظرهای کل سایت ندارد؛
 * پس از چند کالای خوش‌امتیاز، نظرهایشان گرفته و بهترین‌ها انتخاب می‌شود.
 * هر خطایی یعنی بخش نمایش داده نشود. باید داخل <Suspense> باشد.
 */
export async function ReviewsSection() {
  const entries = await loadEntries().catch(() => []);
  return <ReviewsSectionView entries={pickShowcaseReviews(entries)} />;
}

async function loadEntries(): Promise<ShowcaseEntry[]> {
  const { items } = await fetchProducts({ minRating: 4, limit: 8 });
  const rated = items.filter((p) => (p.rating?.count ?? 0) > 0).slice(0, 4);
  const pages = await Promise.all(
    rated.map((p) =>
      listProductReviews(p.id)
        .then((page) =>
          page.items.map((review) => ({
            product: { id: p.id, name: p.name, slug: p.slug },
            review,
          })),
        )
        .catch(() => []),
    ),
  );
  return pages.flat();
}
