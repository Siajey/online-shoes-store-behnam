import type { SiteSettings } from "@/features/settings/types";
import { heroAccent, type HeroSlide } from "./hero-slides";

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
  return slides.map((s, i) => {
    const accent = heroAccent(i);
    return {
      id: s.id,
      eyebrow: "",
      title: s.title,
      sub: s.subtitle ?? "",
      cta: s.ctaLabel ?? "",
      href: s.ctaHref ?? "",
      disc: accent.disc,
      ink: accent.ink,
      upper: "#ffffff",
      stripe: "#14202b",
      shoe: "runner",
      badge: { top: "", bottom: "" },
      bg: { desktop: s.imageUrl, mobile: s.imageUrl },
      bgAlt: s.altText ?? undefined,
      active: true,
    };
  });
}
