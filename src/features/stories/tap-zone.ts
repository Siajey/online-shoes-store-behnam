export type TapAction = "next" | "prev";

/**
 * لمس روی نمایشگر استوری. صفحه راست‌به‌چپ است: لبه‌ی چپ = بعدی، لبه‌ی راست = قبلی، وسط = بعدی.
 * ratio نسبت فاصله‌ی لمس از لبه‌ی چپ به عرض نمایشگر (۰ تا ۱) است.
 */
export function tapAction(ratio: number, rtl = true): TapAction {
  if (ratio < 0.35) return rtl ? "next" : "prev";
  if (ratio > 0.65) return rtl ? "prev" : "next";
  return "next";
}

export type Gesture = "tap" | "swipe-up" | "swipe-down" | "none";

const SWIPE_UP = 60;
const SWIPE_DOWN = 90;
const TAP_SLOP = 12;
const TAP_MS = 250;

/** نوع حرکت انگشت از جابه‌جایی (dx, dy بر حسب پیکسل) و مدت (ms). */
export function classifyGesture(dx: number, dy: number, ms: number): Gesture {
  if (dy <= -SWIPE_UP && -dy > Math.abs(dx)) return "swipe-up";
  if (dy >= SWIPE_DOWN && dy > Math.abs(dx)) return "swipe-down";
  if (Math.abs(dx) <= TAP_SLOP && Math.abs(dy) <= TAP_SLOP && ms <= TAP_MS) return "tap";
  return "none";
}
