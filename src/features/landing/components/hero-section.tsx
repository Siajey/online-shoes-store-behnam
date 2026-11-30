import { fetchSiteSettings } from "@/features/settings/api";
import { activeSlides } from "../hero-slides";
import { heroSlidesFrom } from "../hero-image";
import { Hero } from "./hero";

/**
 * هیرو با اسلایدهای تنظیمات سایت. اگر درخواست خطا بدهد یا اسلایدی نباشد، اسلایدهای پیش‌فرض نشان داده می‌شود.
 * باید داخل <Suspense> باشد (داده‌ی سرور می‌گیرد).
 */
export async function HeroSection() {
  const settings = await fetchSiteSettings().catch(() => null);
  return <Hero slides={heroSlidesFrom(settings, activeSlides())} />;
}
