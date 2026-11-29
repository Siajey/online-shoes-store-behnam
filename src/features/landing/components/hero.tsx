"use client";

import { useState } from "react";
import { activeSlides, stepIndex, type HeroSlide } from "../hero-slides";
import { HeroView } from "./hero-view";

const DEFAULT_SLIDES = activeSlides();

/**
 * هیرو صفحه‌ی اصلی: اسلایدر بنر + دو کارت پیشنهاد.
 * اسلایدها پیش‌فرض از hero-slides.ts می‌آیند؛ HeroSection می‌تواند با تصویر تنظیمات سایت آن را بدهد.
 */
export function Hero({ slides = DEFAULT_SLIDES }: { slides?: readonly HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const step = (delta: number) => setIndex((i) => stepIndex(i, delta, slides.length));
  return (
    <HeroView
      slides={slides}
      index={index}
      onSelect={setIndex}
      onPrev={() => step(-1)}
      onNext={() => step(1)}
    />
  );
}
