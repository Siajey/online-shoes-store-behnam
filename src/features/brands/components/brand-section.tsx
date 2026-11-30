import { fetchBrands } from "../api";
import { brandsCopy as t } from "../copy";
import { BrandSlider } from "./brand-slider";

/**
 * بخش برندهای صفحه‌ی اصلی. اگر درخواست خطا بدهد یا برندی نباشد، چیزی نشان داده نمی‌شود.
 * باید داخل <Suspense> باشد (داده‌ی سرور می‌گیرد).
 */
export async function BrandSection() {
  const brands = await fetchBrands().catch(() => []);
  if (brands.length === 0) return null;
  return (
    <section id="brands" className="mx-auto w-full max-w-300 px-4 py-6 lg:px-8 lg:py-10">
      <h2 className="text-center text-2xl font-medium lg:text-[28px]">{t.title}</h2>
      <div className="mt-6">
        <BrandSlider brands={brands} />
      </div>
    </section>
  );
}
