import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { ShoeIllustration } from "@/components/illustrations/shoe-illustration";
import { cn } from "@/lib/cn";
import { categoryImageSrc } from "../fallback-images";
import { categoryHref } from "../routes";
import type { Category } from "../types";

const grid = "grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className={grid}>
      {categories.map((category) => {
        const imageSrc = categoryImageSrc(category);
        return (
          <li key={category.id}>
            <Link
              href={categoryHref(category.slug)}
              className="group rounded-card bg-surface hover:bg-surface-2 focus-visible:outline-brand flex h-44 flex-col gap-2 overflow-hidden p-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none lg:h-48"
            >
              <span className="text-lg leading-snug font-medium lg:text-xl">{category.name}</span>
              {imageSrc ? (
                // alt خالی: نام دسته همان بالا نوشته شده است. unoptimized تا دامنه‌ی تصاویر نهایی شود.
                // عکس کل فضای باقی‌مانده‌ی کارت را پر می‌کند (object-cover) و گوشه‌هایش گرد است.
                <span className="relative min-h-0 flex-1 overflow-hidden rounded-2xl">
                  <SmartImage
                    src={imageSrc}
                    alt=""
                    unoptimized
                    sizes="(min-width: 60rem) 240px, 45vw"
                    className="object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                  />
                </span>
              ) : (
                <ShoeIllustration className="mt-auto w-28 self-start" />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CategoryGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={grid} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={cn(
            "rounded-card bg-surface h-44 animate-pulse motion-reduce:animate-none lg:h-48",
          )}
        />
      ))}
    </div>
  );
}
