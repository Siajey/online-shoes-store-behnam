import { fetchSiteSettings } from "@/features/settings/api";
import { fetchProducts } from "@/features/products/api";
import { activeSlides } from "../hero-slides";
import { buildAside } from "../hero-aside";
import { heroSlidesFrom } from "../hero-image";
import { Hero } from "./hero";

/**
 * هیرو با اسلایدهای تنظیمات سایت و دو کارت «خبر داغ» (داغ‌ترین تخفیف و پرفروش‌ترین).
 * هر درخواستی خطا بدهد یا داده نباشد، همان بخش به مقدار پیش‌فرض برمی‌گردد.
 * باید داخل <Suspense> باشد (داده‌ی سرور می‌گیرد).
 */
export async function HeroSection() {
  const [settings, recent, best] = await Promise.all([
    fetchSiteSettings().catch(() => null),
    fetchProducts({ limit: 24 }).catch(() => null),
    fetchProducts({ tag: "best_seller", limit: 1 }).catch(() => null),
  ]);
  return (
    <Hero
      slides={heroSlidesFrom(settings, activeSlides())}
      aside={buildAside(recent?.items ?? [], best?.items[0] ?? null)}
    />
  );
}
