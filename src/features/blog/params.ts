export type RawSearchParams = Record<string, string | string[] | undefined>;
export type BlogFilters = { q?: string; tag?: string };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** پارامترهای آدرس را پاک‌سازی می‌کند (حدها مثل بک‌اند: جست‌وجو ۱۰۰ و برچسب ۳۰ نویسه). */
export function parseBlogFilters(raw: RawSearchParams): BlogFilters {
  const q = first(raw.q)?.trim().replace(/\s+/g, " ").slice(0, 100);
  const tag = first(raw.tag)?.trim().slice(0, 30);
  return { q: q || undefined, tag: tag || undefined };
}

export function blogHref(filters: BlogFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.tag) params.set("tag", filters.tag);
  const text = params.toString();
  return text ? `/blog?${text}` : "/blog";
}
