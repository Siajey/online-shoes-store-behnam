"use client";

import { useCallback, useEffect, useState } from "react";
import { getMyReview } from "./api";
import { reviewsCopy as t } from "./copy";
import { reviewMessage } from "./errors";
import type { MyReviewState } from "./types";

type Result = { key: string; scope: string; state: MyReviewState | null; error: string | null };

export type MyReviewHook = {
  /** guest: کاربر وارد نشده؛ درخواستی زده نمی‌شود. */
  status: "guest" | "loading" | "ready" | "error";
  state: MyReviewState | null;
  error: string | null;
  reload: () => void;
};

/** نظر کاربر وارد‌شده برای یک کالا و اینکه می‌تواند نظر بدهد (GET /products/:id/reviews/me). */
export function useMyReview(productId: string, userId: string | undefined): MyReviewHook {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const scope = userId ? `${productId}|${userId}` : null;
  const key = scope ? `${scope}|${reloadKey}` : null;

  useEffect(() => {
    if (!key || !scope) return;
    let cancelled = false;
    getMyReview(productId)
      .then((state) => {
        if (!cancelled) setResult({ key, scope, state, error: null });
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setResult({ key, scope, state: null, error: reviewMessage(e, t.loadError) });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [key, productId, scope]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  if (!key || !scope) return { status: "guest", state: null, error: null, reload };
  const current = result?.key === key ? result : null;
  return {
    status: !current ? "loading" : current.error ? "error" : "ready",
    // هنگام reload همان کاربر و کالا، وضعیت قبلی تا رسیدن نتیجه‌ی تازه می‌ماند.
    state: result?.scope === scope ? result.state : null,
    error: current ? current.error : null,
    reload,
  };
}
