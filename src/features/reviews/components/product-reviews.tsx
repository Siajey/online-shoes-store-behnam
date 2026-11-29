"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { useAuth } from "@/features/auth/use-auth";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";
import { createReview, deleteReview, editReview } from "../api";
import { reviewsCopy as t } from "../copy";
import { isStaleReviewError, reviewMessage } from "../errors";
import { RATINGS, buildReviewInput, type ReviewFormValues } from "../reviews";
import type { Rating } from "../types";
import { useMyReview } from "../use-my-review";
import { useProductReviews } from "../use-product-reviews";
import { MyReviewCard } from "./my-review-card";
import { ReviewForm } from "./review-form";
import { ReviewList } from "./review-list";
import { ReviewSummaryView } from "./review-summary";

export type ReviewProduct = { id: string; name: string; slug: string };

type Mode = "idle" | "create" | "edit";
type FormResult = { ok: true } | { ok: false; message: string };

/**
 * بخش نظرات صفحه‌ی محصول: خلاصه‌ی امتیاز، نظر خود کاربر (ثبت، ویرایش، حذف)،
 * فیلتر امتیاز و فهرست نظرها با «نمایش بیشتر».
 */
export function ProductReviews({ product }: { product: ReviewProduct }) {
  const auth = useAuth();
  const userId = auth.status === "authenticated" ? auth.user.id : undefined;
  const [filter, setFilter] = useState<Rating | null>(null);
  const list = useProductReviews(product.id, filter);
  const mine = useMyReview(product.id, userId);
  const [mode, setMode] = useState<Mode>("idle");
  const [notice, setNotice] = useState<string | null>(null);

  const refresh = () => {
    list.reload();
    mine.reload();
  };

  async function run(action: () => Promise<unknown>, doneNotice: string): Promise<FormResult> {
    try {
      await action();
      setMode("idle");
      setNotice(doneNotice);
      refresh();
      return { ok: true };
    } catch (e) {
      if (isStaleReviewError(e)) {
        setMode("idle");
        refresh();
      }
      return { ok: false, message: reviewMessage(e) };
    }
  }

  const create = (values: ReviewFormValues) =>
    run(() => createReview(product.id, buildReviewInput(values, "create")), t.thanks);

  const myReview = mine.state?.review ?? null;
  const edit = (values: ReviewFormValues) =>
    myReview
      ? run(() => editReview(myReview.id, buildReviewInput(values, "edit")), t.updated)
      : Promise.resolve<FormResult>({ ok: false, message: t.errors.notFound });

  async function remove(): Promise<string | null> {
    if (!myReview) return t.errors.notFound;
    const result = await run(() => deleteReview(myReview.id), t.removed);
    return result.ok ? null : result.message;
  }

  const loginHref = `/login?next=${encodeURIComponent(`/products/${product.slug}#reviews`)}`;
  const summary = list.summary;

  return (
    <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
      <div className="flex flex-col gap-4">
        {summary && summary.count > 0 && <ReviewSummaryView summary={summary} />}

        <div className="rounded-card bg-surface flex flex-col gap-3 p-6">
          {notice && (
            <p role="status" className="text-ok text-sm leading-7">
              {notice}
            </p>
          )}
          {auth.status === "guest" && (
            <>
              <p className="text-fg-secondary text-sm leading-7">{t.loginToWrite}</p>
              <Link
                href={loginHref}
                className="bg-brand text-on-brand focus-visible:outline-brand inline-flex h-13 items-center justify-center rounded-full px-6 text-base font-medium hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {t.loginButton}
              </Link>
            </>
          )}
          {(auth.status === "unknown" || auth.status === "error") && (
            <p className="text-fg-muted text-sm">{t.checking}</p>
          )}
          {auth.status === "authenticated" && mine.status === "loading" && !mine.state && (
            <p className="text-fg-muted text-sm">{t.checking}</p>
          )}
          {auth.status === "authenticated" && mine.status === "error" && (
            <p role="alert" className="text-danger text-sm">
              {mine.error}{" "}
              <button
                type="button"
                onClick={mine.reload}
                className="text-brand underline underline-offset-4"
              >
                {t.retry}
              </button>
            </p>
          )}
          {mine.state && myReview && mode !== "edit" && (
            <MyReviewCard review={myReview} onEdit={() => setMode("edit")} onDelete={remove} />
          )}
          {mine.state && !myReview && mode !== "create" && mine.state.canReview && (
            <Button
              onClick={() => {
                setNotice(null);
                setMode("create");
              }}
            >
              {t.write}
            </Button>
          )}
          {mine.state && !myReview && !mine.state.canReview && (
            <p className="text-fg-secondary text-sm leading-7">{t.cannotReview}</p>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        {mode === "create" && !myReview && (
          <ReviewForm onSubmit={create} onCancel={() => setMode("idle")} />
        )}
        {mode === "edit" && myReview && (
          <ReviewForm
            key={myReview.id}
            title={t.editTitle}
            submitLabel={t.save}
            initial={{
              rating: myReview.rating,
              comment: myReview.comment ?? "",
              displayName: myReview.authorName ?? "",
            }}
            onSubmit={edit}
            onCancel={() => setMode("idle")}
          />
        )}

        {summary && summary.count > 0 && (
          <div
            role="group"
            aria-label={t.filterLabel}
            className="flex flex-wrap items-center gap-2"
          >
            {([null, ...RATINGS] as const).map((n) => (
              <button
                key={n ?? "all"}
                type="button"
                aria-pressed={filter === n}
                onClick={() => setFilter(n)}
                className={cn(
                  "focus-visible:outline-brand inline-flex h-10 items-center rounded-full px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2",
                  filter === n
                    ? "bg-brand text-on-brand font-medium"
                    : "bg-surface-2 text-fg-secondary hover:text-fg",
                )}
              >
                {n === null ? t.filterAll : t.filterStar(toPersianDigits(n))}
              </button>
            ))}
          </div>
        )}

        {list.status === "error" && (
          <StateMessage tone="error">
            {list.error}{" "}
            <button
              type="button"
              onClick={list.reload}
              className="text-brand underline underline-offset-4"
            >
              {t.retry}
            </button>
          </StateMessage>
        )}
        {list.status === "loading" && list.items.length === 0 && (
          <StateMessage>{t.loading}</StateMessage>
        )}
        {list.status === "ready" && list.items.length === 0 && (
          <StateMessage>{filter === null ? t.empty : t.emptyFiltered}</StateMessage>
        )}
        {list.items.length > 0 && <ReviewList reviews={list.items} />}

        {list.nextCursor && (
          <div className="flex flex-col items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void list.loadMore()}
              disabled={list.loadingMore}
            >
              {list.loadingMore ? t.loadingMore : t.loadMore}
            </Button>
            {list.moreError && (
              <p role="alert" className="text-danger text-sm">
                {list.moreError}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
