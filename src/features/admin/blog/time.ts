/** ایران ساعت تابستانی ندارد؛ آفست ثابت +۰۳:۳۰ است. */
const OFFSET_MS = 210 * 60_000;

/** ورودی datetime-local (وقت تهران) → ISO با آفست؛ نامعتبر = null. */
export function fromTehranInput(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const iso = `${local}:00+03:30`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}

/** ISO → مقدار datetime-local به وقت تهران؛ نامعتبر = رشته‌ی خالی. */
export function toTehranInput(iso: string | null): string {
  const ms = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(ms) ? "" : new Date(ms + OFFSET_MS).toISOString().slice(0, 16);
}

export function formatTehran(iso: string | null): string {
  const ms = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(ms)) return "";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(ms));
}
