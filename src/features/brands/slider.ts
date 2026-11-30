/** مسیر محصولات یک برند؛ صفحه‌ی محصولات فیلتر brand را با slug می‌خواند. */
export const brandHref = (slug: string) => `/products?brand=${encodeURIComponent(slug)}`;

/** حداقل عرض مورد نیاز (به تعداد آیتم) تا یک دور اسلایدر از عرض صفحه پهن‌تر شود. */
const MIN_ITEMS_PER_LOOP = 12;

/** هر نسخه‌ی لیست چند بار تکرار شود تا اسلایدر حلقه‌ی بی‌وقفه داشته باشد. */
export const repeatCount = (brandCount: number): number =>
  brandCount <= 0 ? 0 : Math.max(1, Math.ceil(MIN_ITEMS_PER_LOOP / brandCount));

/**
 * اسلایدر سه نسخه‌ی یکسان دارد و از وسط (نسخه‌ی دوم) شروع می‌شود. هر وقت موقعیت از
 * بازه‌ی [0.5، 1.5) عرض یک نسخه بیرون رفت، یک نسخه جابه‌جا می‌شود؛ چون محتوا یکسان است
 * کاربر پرش را نمی‌بیند.
 */
export function wrapPosition(position: number, setWidth: number): number {
  if (setWidth <= 0) return position;
  if (position < setWidth * 0.5) return position + setWidth;
  if (position >= setWidth * 1.5) return position - setWidth;
  return position;
}
