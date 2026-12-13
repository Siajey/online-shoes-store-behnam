import Link from "next/link";
import type { HTMLAttributes, Ref } from "react";
import type { Brand } from "../types";
import { brandsCopy as t } from "../copy";
import { brandHref, repeatCount } from "../slider";

const arrow =
  "bg-surface border-line text-fg hover:border-brand focus-visible:outline-brand absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm focus-visible:outline-2 lg:flex";

function BrandItem({ brand, hidden }: { brand: Brand; hidden: boolean }) {
  return (
    <Link
      href={brandHref(brand.slug)}
      aria-label={t.link(brand.name)}
      tabIndex={hidden ? -1 : undefined}
      draggable={false}
      className="focus-visible:outline-brand group flex w-28 flex-none flex-col items-center gap-2 rounded-2xl p-2 focus-visible:outline-2 lg:w-36"
    >
      {/* صفحه‌ی سفید ثابت: لوگوی تیره یا رنگی در حالت روشن و تاریک هر دو دیده می‌شود. */}
      <span className="flex h-16 w-full items-center justify-center rounded-2xl bg-white p-3 ring-1 ring-black/5 lg:h-20">
        {brand.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={brand.logoUrl}
            alt=""
            draggable={false}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <span className="bg-surface-2 text-fg-muted flex size-14 items-center justify-center rounded-full text-xl font-medium">
            {brand.name.slice(0, 1)}
          </span>
        )}
      </span>
      <span className="text-fg-secondary group-hover:text-fg line-clamp-1 text-sm">
        {brand.name}
      </span>
    </Link>
  );
}

type Props = {
  brands: readonly Brand[];
  scrollerRef: Ref<HTMLDivElement>;
  events: HTMLAttributes<HTMLDivElement>;
  onPrev: () => void;
  onNext: () => void;
};

/**
 * ردیف لوگوی برندها. سه نسخه‌ی یکسان برای حلقه‌ی بی‌وقفه؛ نسخه‌ی اول و سوم برای
 * صفحه‌خوان و کیبورد پنهان هستند. مقصد هر لوگو: /products?brand=slug.
 */
export function BrandSliderView({ brands, scrollerRef, events, onPrev, onNext }: Props) {
  const reps = repeatCount(brands.length);
  const copy = Array.from({ length: reps }, () => brands).flat();
  return (
    <div role="region" aria-label={t.region} className="relative">
      <button type="button" onClick={onPrev} aria-label={t.prev} className={`${arrow} start-0`}>
        ›
      </button>
      <button type="button" onClick={onNext} aria-label={t.next} className={`${arrow} end-0`}>
        ‹
      </button>
      <div
        ref={scrollerRef}
        dir="ltr"
        {...events}
        className="flex [scrollbar-width:none] overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] [&::-webkit-scrollbar]:hidden"
      >
        {[0, 1, 2].map((set) => (
          <ul
            key={set}
            aria-hidden={set !== 1 ? true : undefined}
            dir="rtl"
            className="flex flex-none gap-2"
          >
            {copy.map((brand, i) => (
              <li key={`${brand.id}-${i}`} className="flex-none">
                <BrandItem brand={brand} hidden={set !== 1} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
