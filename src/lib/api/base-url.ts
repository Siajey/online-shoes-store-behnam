/**
 * آدرس پایه‌ی بک‌اند بر حسب جایی که کد اجرا می‌شود.
 *
 * مرورگر: NEXT_PUBLIC_API_URL. در تولید خالی است و درخواست‌ها نسبی هستند (nginx مسیر /api را می‌دهد).
 * سرور Next (مثل صفحه‌ی مقاله و sitemap): آدرس نسبی در Node معنا ندارد و fetch خطا می‌دهد،
 * پس به ترتیب INTERNAL_API_URL (مثلاً http://backend:3000، در زمان اجرا)، سپس
 * NEXT_PUBLIC_API_URL اگر مطلق بود، و در آخر آدرس عمومی سایت استفاده می‌شود.
 */
export function resolveApiBaseUrl(input: {
  isServer: boolean;
  publicApiUrl: string;
  internalApiUrl?: string;
  siteUrl: string;
}): string {
  if (!input.isServer) return input.publicApiUrl;
  const internal = input.internalApiUrl?.trim();
  if (internal) return internal;
  if (/^https?:\/\//i.test(input.publicApiUrl)) return input.publicApiUrl;
  return input.siteUrl;
}
