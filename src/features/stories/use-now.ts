"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;

function subscribe(cb: () => void) {
  const id = setInterval(cb, TICK_MS);
  return () => clearInterval(id);
}

/** زمان فعلی با دقت نیم‌دقیقه. روی سرور null است تا هیدراسیون ناهماهنگ نشود. */
export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / TICK_MS) * TICK_MS,
    () => null,
  );
}
