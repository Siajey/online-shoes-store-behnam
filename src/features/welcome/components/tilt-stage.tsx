"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const RANGE = 12;

/** صحنه‌ای که با حرکت انگشت یا ماوس کمی به آن سمت متمایل می‌شود (اثر عمق). بدون رندر دوباره. */
export function TiltStage({ className, children }: { className?: string; children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = root.current?.getBoundingClientRect();
    const el = inner.current;
    if (!box || !el || box.width === 0 || box.height === 0) return;
    const x = ((e.clientX - box.left) / box.width - 0.5) * 2;
    const y = ((e.clientY - box.top) / box.height - 0.5) * 2;
    el.style.setProperty("--tx", `${(x * RANGE).toFixed(1)}px`);
    el.style.setProperty("--ty", `${(y * RANGE).toFixed(1)}px`);
  };
  const reset = () => {
    inner.current?.style.removeProperty("--tx");
    inner.current?.style.removeProperty("--ty");
  };

  return (
    <div
      ref={root}
      className={className}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={reset}
    >
      <div
        ref={inner}
        className="absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: "translate3d(var(--tx, 0px), var(--ty, 0px), 0)" }}
      >
        {children}
      </div>
    </div>
  );
}
