export const REPLY_MAX = 1000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string): boolean => UUID.test(s.trim());

export type ReplyError = "required" | "tooLong";

/** متن پاسخ فروشگاه: غیرخالی و حداکثر ۱۰۰۰ نویسه. */
export function validateReply(
  text: string,
): { ok: true; value: string } | { ok: false; error: ReplyError } {
  const value = text.trim();
  if (!value) return { ok: false, error: "required" };
  if (value.length > REPLY_MAX) return { ok: false, error: "tooLong" };
  return { ok: true, value };
}
