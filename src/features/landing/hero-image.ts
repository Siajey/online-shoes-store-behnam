import type { HeroSlide } from "./hero-slides";
import type { HeroSetting } from "@/features/settings/types";

/**
 * تصویر hero تنظیمات سایت را پس‌زمینه‌ی اسلاید اول می‌کند (دسکتاپ و موبایل همان یک تصویر).
 * بدون تصویر، اسلایدها دست‌نخورده می‌مانند.
 */
export function withHeroImage(
  slides: readonly HeroSlide[],
  hero: HeroSetting | null | undefined,
): HeroSlide[] {
  const [first, ...rest] = slides;
  if (!first || !hero?.imageUrl) return [...slides];
  return [
    {
      ...first,
      bg: { desktop: hero.imageUrl, mobile: hero.imageUrl },
      bgAlt: hero.altText ?? undefined,
    },
    ...rest,
  ];
}
