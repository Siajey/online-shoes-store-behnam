"use client";

import type { Brand } from "../types";
import { BrandSliderView } from "./brand-slider-view";
import { useMarquee } from "./use-marquee";

/** اسلایدر برندها: خودکار آرام حرکت می‌کند و با ماوس یا لمس می‌ایستد. */
export function BrandSlider({ brands }: { brands: readonly Brand[] }) {
  const m = useMarquee();
  return (
    <BrandSliderView
      brands={brands}
      scrollerRef={m.ref}
      events={m.events}
      onPrev={m.prev}
      onNext={m.next}
    />
  );
}
