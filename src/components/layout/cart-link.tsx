"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { useAddedTick } from "@/features/cart/feedback";
import { useCartCount } from "@/features/cart/use-cart";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { layoutCopy } from "./copy";

type ViewProps = {
  count: number;
  className?: string;
  badgeClassName?: string;
  children: ReactNode;
  linkRef?: Ref<HTMLAnchorElement>;
};

const MAX_SHOWN = 99;

/** لینک سبد خرید با شمارنده‌ی کالاها. */
export function CartLinkView({ count, className, badgeClassName, children, linkRef }: ViewProps) {
  const shown = count > MAX_SHOWN ? `${toPersianDigits(MAX_SHOWN)}+` : toPersianDigits(count);
  const label = count > 0 ? layoutCopy.cartWithCount(toPersianDigits(count)) : layoutCopy.cart;
  return (
    <Link ref={linkRef} href="/cart" aria-label={label} className={className}>
      {children}
      {count > 0 && (
        <span
          aria-hidden="true"
          className={cn(
            "bg-danger text-fg absolute flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px]",
            badgeClassName ?? "-end-0.5 -top-0.5",
          )}
        >
          {shown}
        </span>
      )}
    </Link>
  );
}

/** نسخه‌ی متصل به سبد. روی سرور صفر نشان می‌دهد و بعد از بارگذاری عدد واقعی جایگزین می‌شود. */
export function CartLink(props: Omit<ViewProps, "count">) {
  const count = useCartCount();
  const tick = useAddedTick();
  const ref = useRef<HTMLAnchorElement>(null);

  // با هر افزودن موفق، آیکون سبد یک جهش کوتاه می‌کند (با «کاهش حرکت» سیستم خاموش است).
  useEffect(() => {
    const el = ref.current;
    if (tick === 0 || !el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.35) rotate(-8deg)", offset: 0.3 },
        { transform: "scale(0.92) rotate(5deg)", offset: 0.6 },
        { transform: "scale(1)" },
      ],
      { duration: 480, easing: "ease-out" },
    );
  }, [tick]);

  return <CartLinkView count={count} linkRef={ref} {...props} />;
}
