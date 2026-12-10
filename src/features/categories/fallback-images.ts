import type { Category } from "./types";

/**
 * تصویر پیش‌فرض دسته‌های فروشگاه؛ فایل‌ها را scripts/fetch-category-images.py در public/categories می‌سازد.
 * فقط وقتی استفاده می‌شود که برای دسته در پنل ادمین تصویری آپلود نشده باشد.
 */
const FALLBACK_SLUGS = [
  "hiking-boots",
  "trekking-shoes",
  "trail-running-shoes",
  "waterproof-gore-tex-shoes",
  "running-shoes",
  "casual-shoes",
  "training-shoes",
  "walking-shoes",
] as const;

const FALLBACKS: ReadonlyMap<string, string> = new Map(
  FALLBACK_SLUGS.map((slug) => [slug, `/categories/${slug}.webp`]),
);

/** تصویر آپلودشده‌ی ادمین، وگرنه تصویر پیش‌فرض همان slug، وگرنه undefined. */
export function categoryImageSrc(
  category: Pick<Category, "slug" | "imageUrl">,
): string | undefined {
  return category.imageUrl || FALLBACKS.get(category.slug);
}
