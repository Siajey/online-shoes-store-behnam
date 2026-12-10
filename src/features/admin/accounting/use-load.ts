"use client";

import { useCallback, useEffect, useState } from "react";
import { accountingError } from "./errors";
import { accountingCopy as t } from "./copy";

export type LoadState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T; refreshing: boolean };

type Result<T> = { params: unknown; round: number; data?: T; error?: string };

/**
 * دریافت داده برای یک بخش. `load` باید تابع پایدار (import شده) باشد و `params` با useMemo ساخته شود.
 * با عوض‌شدن params حالت «loading» می‌شود؛ با reload() داده‌ی قبلی می‌ماند و refreshing=true است.
 */
export function useLoad<T, P>(
  params: P,
  load: (params: P, signal: AbortSignal) => Promise<T>,
): { state: LoadState<T>; reload: () => void } {
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    load(params, controller.signal)
      .then((data) => setResult({ params, round, data }))
      .catch((e: unknown) => {
        if (!controller.signal.aborted)
          setResult({ params, round, error: accountingError(e, t.loadError) });
      });
    return () => controller.abort();
  }, [params, load, round]);

  const reload = useCallback(() => setRound((r) => r + 1), []);

  let state: LoadState<T>;
  if (!result || result.params !== params) state = { status: "loading" };
  else if (result.error !== undefined) state = { status: "error", message: result.error };
  else state = { status: "ready", data: result.data as T, refreshing: result.round !== round };
  return { state, reload };
}
