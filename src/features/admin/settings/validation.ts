import type { HeroUpdate } from "./types";

export const HERO_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const HERO_MAX_BYTES = 5 * 1024 * 1024;
export const HERO_ALT_MAX = 200;

export type HeroFileError = "type" | "size" | "empty";

/** نوع (jpg، png، webp) و حجم (۱ بایت تا ۵ مگابایت) پیش از درخواست بررسی می‌شود. */
export function validateHeroFile(file: { type: string; size: number }): HeroFileError | null {
  if (!(HERO_IMAGE_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size <= 0) return "empty";
  if (file.size > HERO_MAX_BYTES) return "size";
  return null;
}

export const isAltTooLong = (alt: string): boolean => alt.trim().length > HERO_ALT_MAX;

/**
 * بدنه‌ی ذخیره‌ی hero فقط با فیلدهای تغییرکرده. متن جایگزین خالی‌شده null می‌شود (پاک کردن).
 * اگر چیزی تغییر نکرده باشد null برمی‌گرداند (سرور بدنه‌ی خالی را نمی‌پذیرد).
 */
export function buildHeroUpdate(input: {
  savedAlt: string | null;
  altInput: string;
  imageKey?: string;
}): HeroUpdate | null {
  const body: HeroUpdate = {};
  if (input.imageKey) body.imageKey = input.imageKey;
  const alt = input.altInput.trim();
  if (alt !== (input.savedAlt ?? "").trim()) body.altText = alt === "" ? null : alt;
  return Object.keys(body).length > 0 ? body : null;
}
