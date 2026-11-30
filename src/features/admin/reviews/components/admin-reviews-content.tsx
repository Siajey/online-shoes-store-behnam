"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import type { Rating } from "@/features/reviews/types";
import {
  deleteAdminReview,
  deleteReviewReply,
  listAdminReviews,
  recalculateRatings,
  replyToReview,
} from "../api";
import { adminReviewsCopy as t } from "../copy";
import { adminReviewError, isStaleAdminReviewError } from "../errors";
import type { AdminReview, AdminReviewFilter, ReplyFilter } from "../types";
import { isUuid, validateReply } from "../validation";
import {
  RecalcPanel,
  ReviewFilters,
  ReviewRows,
  type Confirm,
  type RecalcPanelProps,
} from "./admin-reviews-view";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminReview[]; nextCursor: string | null };

const NO_FILTER: AdminReviewFilter = { rating: null, reply: "all", productId: "" };

/** مدیریت نظرها: فیلتر، پاسخ، حذف نظر و پاسخ، و بازمحاسبه‌ی امتیاز کالاها. */
export function AdminReviewsContent() {
  const [filter, setFilter] = useState<AdminReviewFilter>(NO_FILTER);
  const [draftRating, setDraftRating] = useState("");
  const [draftReply, setDraftReply] = useState<ReplyFilter>("all");
  const [draftProduct, setDraftProduct] = useState("");
  const [productError, setProductError] = useState<string>();
  const [state, setState] = useState<State>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Confirm>(null);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [recalc, setRecalc] = useState<{
    confirming: boolean;
    running: boolean;
    message: RecalcPanelProps["message"];
  }>({ confirming: false, running: false, message: null });

  useEffect(() => {
    let cancelled = false;
    listAdminReviews(filter)
      .then((page) => {
        if (!cancelled) setState({ status: "ready", ...page });
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: "error", message: adminReviewError(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [filter, reloadKey]);

  function refresh() {
    setState({ status: "loading" });
    setReplyingId(null);
    setConfirming(null);
    setReloadKey((k) => k + 1);
  }

  function applyFilter() {
    const product = draftProduct.trim();
    if (product && !isUuid(product)) {
      setProductError(t.filters.badProduct);
      return;
    }
    setProductError(undefined);
    setActionError(undefined);
    setState({ status: "loading" });
    setReplyingId(null);
    setConfirming(null);
    setFilter({
      rating: draftRating ? (Number(draftRating) as Rating) : null,
      reply: draftReply,
      productId: product,
    });
  }

  function clearFilter() {
    setDraftRating("");
    setDraftReply("all");
    setDraftProduct("");
    setProductError(undefined);
    setState({ status: "loading" });
    setFilter(NO_FILTER);
  }

  async function loadMore() {
    if (state.status !== "ready" || !state.nextCursor) return;
    setLoadingMore(true);
    try {
      const page = await listAdminReviews(filter, state.nextCursor);
      setState({
        status: "ready",
        items: [
          ...state.items,
          ...page.items.filter((n) => !state.items.some((i) => i.id === n.id)),
        ],
        nextCursor: page.nextCursor,
      });
    } catch (e) {
      setActionError(adminReviewError(e, t.loadError));
    } finally {
      setLoadingMore(false);
    }
  }

  const replaceRow = (next: AdminReview) =>
    setState((s) =>
      s.status === "ready" ? { ...s, items: s.items.map((i) => (i.id === next.id ? next : i)) } : s,
    );

  /** خطای عملیات؛ اگر ردیف کهنه بود فهرست را تازه می‌کند. */
  function fail(e: unknown) {
    setActionError(adminReviewError(e));
    if (isStaleAdminReviewError(e)) refresh();
  }

  async function saveReply() {
    if (!replyingId) return;
    const check = validateReply(replyText);
    if (!check.ok) {
      setReplyError(t.errors[check.error]);
      return;
    }
    setReplyError(undefined);
    setActionError(undefined);
    setBusyId(replyingId);
    try {
      replaceRow(await replyToReview(replyingId, check.value));
      setReplyingId(null);
    } catch (e) {
      fail(e);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!confirming) return;
    const { id, kind } = confirming;
    setBusyId(id);
    setActionError(undefined);
    try {
      if (kind === "reply") {
        replaceRow(await deleteReviewReply(id));
      } else {
        await deleteAdminReview(id);
        setState((s) =>
          s.status === "ready" ? { ...s, items: s.items.filter((i) => i.id !== id) } : s,
        );
      }
      setConfirming(null);
    } catch (e) {
      setConfirming(null);
      fail(e);
    } finally {
      setBusyId(null);
    }
  }

  async function runRecalc() {
    setRecalc((r) => ({ ...r, running: true, message: null }));
    try {
      const n = await recalculateRatings();
      setRecalc({
        confirming: false,
        running: false,
        message: { tone: "ok", text: t.recalc.done(n) },
      });
    } catch (e) {
      setRecalc({
        confirming: false,
        running: false,
        message: { tone: "error", text: adminReviewError(e, t.recalc.error) },
      });
    }
  }

  return (
    <section aria-labelledby="admin-reviews-title" className="flex flex-col gap-5">
      <h2 id="admin-reviews-title" className="text-xl font-medium">
        {t.title}
      </h2>
      <ReviewFilters
        rating={draftRating}
        reply={draftReply}
        productId={draftProduct}
        productError={productError}
        onRating={setDraftRating}
        onReply={setDraftReply}
        onProductId={setDraftProduct}
        onApply={applyFilter}
        onClear={clearFilter}
      />

      {state.status === "loading" && <StateMessage>{t.loading}</StateMessage>}
      {state.status === "error" && (
        <div className="flex flex-col items-center gap-4">
          <StateMessage tone="error" className="w-full">
            {state.message}
          </StateMessage>
          <Button variant="secondary" onClick={refresh}>
            {t.retry}
          </Button>
        </div>
      )}
      {state.status === "ready" && (
        <>
          <ReviewRows
            reviews={state.items}
            busyId={busyId}
            confirming={confirming}
            replyingId={replyingId}
            replyText={replyText}
            replyError={replyError}
            actionError={actionError}
            onStartReply={(r) => {
              setActionError(undefined);
              setConfirming(null);
              setReplyError(undefined);
              setReplyText(r.reply?.text ?? "");
              setReplyingId(r.id);
            }}
            onReplyText={setReplyText}
            onSaveReply={() => void saveReply()}
            onCancelReply={() => setReplyingId(null)}
            onAskDelete={(id, kind) => {
              setActionError(undefined);
              setReplyingId(null);
              setConfirming({ id, kind });
            }}
            onConfirmDelete={() => void confirmDelete()}
            onCancelDelete={() => setConfirming(null)}
          />
          {state.nextCursor && (
            <Button
              variant="outline"
              className="self-center"
              loading={loadingMore}
              onClick={() => void loadMore()}
            >
              {loadingMore ? t.loadingMore : t.loadMore}
            </Button>
          )}
        </>
      )}

      <RecalcPanel
        confirming={recalc.confirming}
        running={recalc.running}
        message={recalc.message}
        onAsk={() => setRecalc((r) => ({ ...r, confirming: true, message: null }))}
        onConfirm={() => void runRecalc()}
        onCancel={() => setRecalc((r) => ({ ...r, confirming: false }))}
      />
    </section>
  );
}
