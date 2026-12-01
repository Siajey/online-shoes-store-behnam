/** مسیر محصولات برای یک علاقه؛ صفحه‌ی محصولات پارامتر q را برای جستجو می‌خواند. */
export const interestHref = (q: string) => `/products?q=${encodeURIComponent(q)}`;

/** اندیس بعدی کلمه‌ی چرخان (حلقه‌ای). */
export const nextIndex = (current: number, length: number): number =>
  length <= 0 ? 0 : (current + 1) % length;
