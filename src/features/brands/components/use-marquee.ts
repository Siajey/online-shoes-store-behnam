"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { wrapPosition } from "../slider";

/** سرعت حرکت خودکار (پیکسل بر ثانیه). */
const SPEED = 28;
/** بعد از لمس، اسکرول چرخ ماوس یا دکمه، چند میلی‌ثانیه حرکت خودکار صبر می‌کند. */
const RESUME_DELAY = 1500;
const STEP = 280;

/**
 * اسکرول خودکار و آرام یک ردیف با حلقه‌ی بی‌وقفه. با ماوس روی آن، لمس یا فوکوس کیبورد می‌ایستد
 * و کاربر خودش اسکرول می‌کند. اگر کاربر حرکت کاهش‌یافته خواسته باشد، خودکار حرکت نمی‌کند.
 * ردیف سه نسخه‌ی یکسان دارد (طول هر نسخه = یک‌سوم scrollWidth).
 */
export function useMarquee() {
  const ref = useRef<HTMLDivElement>(null);
  const hold = useRef({ paused: false, until: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const setWidth = () => el.scrollWidth / 3;
    el.scrollLeft = setWidth();
    let pos = el.scrollLeft;
    let last = pos;
    let prev = performance.now();
    let raf = 0;

    const onScroll = () => {
      const fixed = wrapPosition(el.scrollLeft, setWidth());
      if (fixed !== el.scrollLeft) {
        el.scrollLeft = fixed;
        pos = fixed;
        last = el.scrollLeft;
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => {
      const dt = Math.min(now - prev, 64) / 1000;
      prev = now;
      // اگر کاربر خودش اسکرول کرده، از همان نقطه ادامه بده.
      if (el.scrollLeft !== last) pos = el.scrollLeft;
      if (!hold.current.paused && now >= hold.current.until) {
        pos += SPEED * dt;
        el.scrollLeft = pos;
      }
      last = el.scrollLeft;
      raf = requestAnimationFrame(tick);
    };
    if (!reduce) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const later = () => {
    hold.current.until = performance.now() + RESUME_DELAY;
  };
  const scrollBy = (direction: 1 | -1) => {
    later();
    ref.current?.scrollBy({ left: direction * STEP, behavior: "smooth" });
  };

  const events = {
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === "mouse") hold.current.paused = true;
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === "mouse") hold.current.paused = false;
    },
    onTouchStart: () => {
      hold.current.paused = true;
    },
    onTouchEnd: () => {
      hold.current.paused = false;
      later();
    },
    onTouchCancel: () => {
      hold.current.paused = false;
      later();
    },
    onWheel: later,
    onFocus: () => {
      hold.current.paused = true;
    },
    onBlur: () => {
      hold.current.paused = false;
    },
  };

  return { ref, events, prev: () => scrollBy(-1), next: () => scrollBy(1) };
}
