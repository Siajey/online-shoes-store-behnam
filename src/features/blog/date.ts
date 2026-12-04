/** تاریخ فارسی به وقت تهران؛ ورودی نامعتبر = رشته‌ی خالی. */
export function formatBlogDate(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeZone: "Asia/Tehran" }).format(
    new Date(ms),
  );
}

export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
