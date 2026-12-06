"use client";

import { useEffect, useState } from "react";
import { HERO_AUTOPLAY_MS, activeSlides, stepIndex, type HeroSlide } from "../hero-slides";
import type { AsideItem } from "../hero-aside";
import { HeroView } from "./hero-view";

const DEFAULT_SLIDES = activeSlides();

/**
 * هیرو صفحه‌ی اصلی: اسلایدر بنر + دو کارت پیشنهاد.
 * اسلایدها پیش‌فرض از hero-slides.ts می‌آیند؛ HeroSection می‌تواند با تصویر تنظیمات سایت آن را بدهد.
 * اسلاید خودکار عوض می‌شود؛ با ماوس، لمس یا فوکوس روی هیرو متوقف می‌شود و اگر کاربر
 * کاهش حرکت را خواسته باشد اصلاً خودکار نیست.
 */
export function Hero({
  slides = DEFAULT_SLIDES,
  aside,
}: {
  slides?: readonly HeroSlide[];
  aside?: readonly AsideItem[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const many = slides.length > 1;
  const step = (delta: number) => setIndex((i) => stepIndex(i, delta, slides.length));

  useEffect(() => {
    if (!many || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => {
      setIndex((i) => stepIndex(i, 1, slides.length));
    }, HERO_AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [many, paused, index, slides.length]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <HeroView
        slides={slides}
        index={index}
        onSelect={setIndex}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        autoRotating={many && !paused}
        aside={aside}
      />
    </div>
  );
}
