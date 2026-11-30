import type { SiteSettings } from "@/features/settings/types";
import type { HeroSlide } from "./hero-slides";

/** رنگ دکمه و نقطه‌ی هر اسلاید سرور (چرخشی)، هم‌رنگ طرح پیش‌فرض. */
const COLORS = ["#5b9fe3", "#f2b84b", "#e5532d", "#59c7be", "#9b8cff"];

/**
 * اسلایدهای سایت: اگر بک‌اند اسلاید داده باشد همان‌ها (تصویر پس‌زمینه، عنوان، زیرعنوان و دکمه)،
 * وگرنه اسلایدهای پیش‌فرض. دسکتاپ و موبایل یک تصویر دارند.
 */
export function heroSlidesFrom(
  settings: SiteSettings | null | undefined,
  fallback: readonly HeroSlide[],
): HeroSlide[] {
  const slides = settings?.hero.slides ?? [];
  if (slides.length === 0) return [...fallback];
  return slides.map((s, i) => ({
    id: s.id,
    eyebrow: "",
    title: s.title,
    sub: s.subtitle ?? "",
    cta: s.ctaLabel ?? "",
    href: s.ctaHref ?? "",
    disc: COLORS[i % COLORS.length],
    upper: "#ffffff",
    stripe: "#14202b",
    shoe: "runner",
    badge: { top: "", bottom: "" },
    bg: { desktop: s.imageUrl, mobile: s.imageUrl },
    bgAlt: s.altText ?? undefined,
    active: true,
  }));
}
