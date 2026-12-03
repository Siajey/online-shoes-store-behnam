import { toPersianDigits } from "@/lib/format";
import { storiesCopy as t } from "./copy";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** شمارش معکوس فقط وقتی کم‌تر از این مانده نشان داده می‌شود (حس فوریت). */
const SHOW_WITHIN = 2 * DAY;
/** کم‌تر از این = فوری */
const URGENT_WITHIN = 3 * HOUR;

export type Countdown = { text: string; urgent: boolean };

/** «۶ ساعت مانده». اگر منقضی شده یا هنوز دور است، null. */
export function countdownOf(expiresAt: string, now: number): Countdown | null {
  const left = Date.parse(expiresAt) - now;
  if (Number.isNaN(left) || left <= 0 || left > SHOW_WITHIN) return null;
  const [amount, unit] =
    left < HOUR
      ? ([Math.max(1, Math.ceil(left / MINUTE)), "minute"] as const)
      : left < DAY
        ? ([Math.floor(left / HOUR), "hour"] as const)
        : ([Math.floor(left / DAY), "day"] as const);
  return { text: t.timeLeft(toPersianDigits(amount), unit), urgent: left < URGENT_WITHIN };
}
