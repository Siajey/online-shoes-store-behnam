import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { landingCopy } from "../copy";

/**
 * بنر تبلیغاتی صفحه‌ی اصلی (موبایل و دسکتاپ).
 * درصد تخفیف یا قیمت نمایش داده نمی‌شود چون بک‌اند هنوز تخفیف ندارد.
 * دکمه‌ی اصلی به همه‌ی محصولات و دکمه‌ی دوم به لیست ارزان‌ترین‌ها می‌رود.
 */
export function OfferBanner() {
  return (
    <section
      aria-labelledby="offer-title"
      className="mx-auto w-full max-w-300 px-4 py-6 lg:px-8 lg:py-10"
    >
      <div className="rounded-card bg-brand text-on-brand relative isolate overflow-hidden px-6 py-8 lg:px-12 lg:py-12">
        <div
          aria-hidden="true"
          className="bg-on-brand/10 pointer-events-none absolute -start-16 -top-20 -z-10 size-64 rounded-full lg:size-96"
        />
        <div
          aria-hidden="true"
          className="bg-on-brand/10 pointer-events-none absolute -end-10 -bottom-24 -z-10 size-56 rounded-full lg:size-80"
        />
        <div
          aria-hidden="true"
          className="border-on-brand/20 pointer-events-none absolute end-1/4 top-6 -z-10 size-24 rounded-full border-2 lg:size-40"
        />

        <div className="flex flex-col items-center gap-6 text-center lg:flex-row lg:justify-between lg:gap-10 lg:text-start">
          <div className="flex max-w-xl flex-col items-center gap-4 lg:items-start">
            <span className="bg-on-brand/15 inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium">
              {landingCopy.offerTag}
            </span>
            <h2
              id="offer-title"
              className="text-2xl leading-[1.6] font-semibold lg:text-4xl lg:leading-[1.5]"
            >
              {landingCopy.offerTitle}
            </h2>
            <p className="text-sm leading-8 opacity-90 lg:text-base">{landingCopy.offerText}</p>
            <ul className="flex flex-wrap justify-center gap-2 lg:justify-start">
              {landingCopy.offerChips.map((chip) => (
                <li
                  key={chip}
                  className="border-on-brand/30 rounded-full border px-3 py-1 text-xs lg:text-sm"
                >
                  {chip}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="/products"
                className={buttonVariants({ size: "lg", variant: "secondary" })}
              >
                {landingCopy.offerCta}
              </Link>
              <Link
                href="/products?sort=price-asc"
                className="focus-visible:outline-on-brand inline-flex h-13 items-center rounded-full px-5 text-base underline underline-offset-4 focus-visible:outline-2"
              >
                {landingCopy.offerCheapCta}
              </Link>
            </div>
          </div>

          <div aria-hidden="true" className="animate-float relative motion-reduce:animate-none">
            <Image
              src="/brand/welcome-shoe.png"
              alt=""
              width={780}
              height={520}
              sizes="(min-width: 60rem) 420px, 260px"
              className="h-auto w-64 -rotate-12 drop-shadow-2xl lg:w-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
