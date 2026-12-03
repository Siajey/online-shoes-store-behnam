/** مثل بک‌اند: مسیر نسبی با یک «/» (نه «//») یا آدرس http/https؛ حداکثر ۵۰۰ نویسه. */
export const MAX_HREF = 500;

export function isSafeHref(href: string): boolean {
  if (href.length === 0 || href.length > MAX_HREF) return false;
  return /^\/(?!\/)/.test(href) || /^https?:\/\//i.test(href);
}

export const isInternalHref = (href: string): boolean => href.startsWith("/");
