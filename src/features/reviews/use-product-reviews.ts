"use client";

import { useCallback, useEffect, useState } from "react";
import { listProductReviews } from "./api";
import { reviewsCopy as t } from "./copy";
import { reviewMessage } from "./errors";
import type { Rating, Review, ReviewSummary } from "./types";

type Result = {
  key: string;
  productId: string;
  scope: string;
  error: string | null;
  summary: ReviewSummary | null;
  items: readonly Review[];
  nextCursor: string | null;
};

export type ProductReviewsState = {
  status: "loading" | "ready" | "error";
  /** خلاصه‌ی کل کالا؛ به فیلتر امتیاز وابسته نیست. */
  summary: ReviewSummary | null;
  items: readonly Review[];
  nextCursor: string | null;
  error: string | null;
  loadingMore: boolean;
  moreError: string | null;
  loadMore: () => Promise<void>;
  /** دوباره از صفحه‌ی اول خواندن (بعد از ثبت، ویرایش یا حذف) */
  reload: () => void;
};

/**
 * نظرهای یک کالا با فیلتر امتیاز و صفحه‌بندی cursor.
 * وضعیت «در حال بارگذاری» از روی کلید نتیجه حساب می‌شود (نه setState هم‌زمان در effect)؛
 * هنگام reload همان کالا و فیلتر، فهرست قبلی تا رسیدن نتیجه‌ی تازه دیده می‌ماند.
 */
export function useProductReviews(productId: string, rating: Rating | null): ProductReviewsState {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [more, setMore] = useState<{ loading: boolean; error: string | null }>({
    loading: false,
    error: null,
  });
  const scope = `${productId}|${rating ?? ""}`;
  const key = `${scope}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;
    listProductReviews(productId, { rating: rating ?? undefined })
      .then((page) => {
        if (cancelled) return;
        setResult({
          key,
          productId,
          scope,
          error: null,
          summary: page.summary,
          items: page.items,
          nextCursor: page.nextCursor,
        });
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setResult((prev) => ({
          key,
          productId,
          scope,
          error: reviewMessage(e, t.loadError),
          summary: prev?.productId === productId ? prev.summary : null,
          items: prev?.scope === scope ? prev.items : [],
          nextCursor: null,
        }));
      });
    return () => {
      cancelled = true;
    };
  }, [key, productId, rating, scope]);

  const current = result?.key === key ? result : null;
  const sameScope = result?.scope === scope;

  const loadMore = useCallback(async () => {
    if (!result || result.key !== key || !result.nextCursor || more.loading) return;
    setMore({ loading: true, error: null });
    try {
      const page = await listProductReviews(productId, {
        rating: rating ?? undefined,
        cursor: result.nextCursor,
      });
      setResult((prev) => {
        if (!prev || prev.key !== key) return prev;
        const known = new Set(prev.items.map((r) => r.id));
        return {
          ...prev,
          items: [...prev.items, ...page.items.filter((r) => !known.has(r.id))],
          nextCursor: page.nextCursor,
        };
      });
      setMore({ loading: false, error: null });
    } catch (e) {
      setMore({ loading: false, error: reviewMessage(e, t.loadError) });
    }
  }, [key, more.loading, productId, rating, result]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return {
    status: !current ? "loading" : current.error ? "error" : "ready",
    summary: result?.productId === productId ? result.summary : null,
    items: sameScope && result ? result.items : [],
    nextCursor: current ? current.nextCursor : null,
    error: current ? current.error : null,
    loadingMore: more.loading,
    moreError: more.error,
    loadMore,
    reload,
  };
}
