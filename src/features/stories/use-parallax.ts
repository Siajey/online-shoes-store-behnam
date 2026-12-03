"use client";

import { useCallback, useEffect, useRef } from "react";

const MAX = 14;

/**
 * حرکت عمق: تصویر با موس یا کج کردن گوشی کمی جابه‌جا می‌شود.
 * مقدار مستقیم روی عنصر نوشته می‌شود (بدون رندر دوباره). در «کاهش حرکت» غیرفعال است.
 */
export function useParallax(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  const set = useCallback((x: number, y: number) => {
    const el = ref.current;
    if (!el) return;
    const cx = Math.max(-1, Math.min(1, x));
    const cy = Math.max(-1, Math.min(1, y));
    el.style.transform = `translate3d(${(-cx * MAX).toFixed(1)}px, ${(-cy * MAX).toFixed(1)}px, 0) scale(1.1)`;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      set(e.gamma / 25, (e.beta - 45) / 25);
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [enabled, set]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.pointerType !== "mouse") return;
      const r = e.currentTarget.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    },
    [enabled, set],
  );

  return { ref, onPointerMove };
}
