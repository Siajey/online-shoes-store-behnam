import { fetchSiteSettings } from "@/features/settings/api";
import { activeSlides } from "../hero-slides";
import { withHeroImage } from "../hero-image";
import { Hero } from "./hero";

/**
 * هیرو با تصویر تنظیمات سایت. اگر درخواست خطا بدهد یا تصویری نباشد، همان اسلایدهای پیش‌فرض نشان داده می‌شود.
 * باید داخل <Suspense> باشد (داده‌ی سرور می‌گیرد).
 */
export async function HeroSection() {
  const settings = await fetchSiteSettings().catch(() => null);
  return <Hero slides={withHeroImage(activeSlides(), settings?.hero)} />;
}
