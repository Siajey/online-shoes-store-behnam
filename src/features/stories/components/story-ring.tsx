import { cn } from "@/lib/cn";

/* ───────── تنظیمات ظاهر حلقه؛ فقط همین مقدارها را عوض کنید ───────── */

/** مدت یک دور چرخش (ثانیه). کمتر = سریع‌تر، بیشتر = آهسته‌تر. */
const SPIN_SECONDS = 6;

/** درخشش آبی دور حلقه. برای حذف کامل false بگذارید. */
const GLOW = true;
/** شدت درخشش، بین ۰ و ۱ */
const GLOW_OPACITY = 1.15;
/** مدت یک رفت‌وبرگشت درخشش (ثانیه) */
const GLOW_SECONDS = 3.5;

/** درصد سفیدیِ سرِ روشن گرادینت: بیشتر = آبی کم‌رنگ‌تر. */
const LIGHT_WHITE_PERCENT = 80;
/** درصد سیاهیِ سرِ تیره گرادینت: بیشتر = آبی پررنگ‌تر و تیره‌تر. */
const DARK_BLACK_PERCENT = 35;

/* ──────────────────────────────────────────────────────────────── */

const LIGHT = `color-mix(in oklab, currentColor ${100 - LIGHT_WHITE_PERCENT}%, white)`;
const DARK = `color-mix(in oklab, currentColor ${100 - DARK_BLACK_PERCENT}%, black)`;
const GRADIENT = `conic-gradient(from 0deg, ${LIGHT}, ${DARK}, ${LIGHT})`;

/**
 * حلقه‌ی استوری مثل اینستاگرام: دیده‌نشده = حلقه‌ی گرادینت آبی که آهسته می‌چرخد؛
 * دیده‌شده = حلقه‌ی ساکن خاکستری. با «کاهش حرکت» سیستم، چرخش و درخشش خاموش است.
 */
export function StoryRing({
  seen,
  className,
  children,
}: {
  seen: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span data-seen={seen} className={cn("relative block rounded-full", className)}>
      <span aria-hidden="true" className="bg-line absolute inset-0 rounded-full" />
      {GLOW && !seen && (
        <span
          aria-hidden="true"
          style={{ opacity: GLOW_OPACITY, animationDuration: `${GLOW_SECONDS}s` }}
          className="bg-brand absolute -inset-1 rounded-full blur-md motion-safe:animate-pulse"
        />
      )}
      <span
        aria-hidden="true"
        style={{ backgroundImage: GRADIENT, animationDuration: `${SPIN_SECONDS}s` }}
        className={cn(
          "text-brand absolute inset-0 rounded-full transition-opacity duration-500 motion-reduce:transition-none",
          seen ? "opacity-0" : "opacity-100 motion-safe:animate-spin",
        )}
      />
      {/* فاصله‌ی باریک بین حلقه و عکس */}
      <span aria-hidden="true" className="bg-page absolute inset-[5%] rounded-full" />
      <span className="absolute inset-[9%] block overflow-hidden rounded-full">{children}</span>
    </span>
  );
}
