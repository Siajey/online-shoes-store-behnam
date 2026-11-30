import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { cn } from "@/lib/cn";
import { RatingStars } from "@/features/reviews/components/rating-stars";
import { RATINGS, formatReviewDate } from "@/features/reviews/reviews";
import { adminReviewsCopy as t } from "../copy";
import type { AdminReview, ReplyFilter } from "../types";
import { REPLY_MAX } from "../validation";

const RATING_OPTIONS = RATINGS.map((n) => ({ value: String(n), label: t.filters.star(n) }));
const REPLY_OPTIONS = [
  { value: "with", label: t.filters.withReply },
  { value: "without", label: t.filters.withoutReply },
];

export type FiltersProps = {
  rating: string;
  reply: ReplyFilter;
  productId: string;
  productError?: string;
  onRating: (v: string) => void;
  onReply: (v: ReplyFilter) => void;
  onProductId: (v: string) => void;
  onApply: () => void;
  onClear: () => void;
};

export function ReviewFilters(p: FiltersProps) {
  return (
    <form
      noValidate
      className="rounded-card bg-surface flex flex-wrap items-start gap-4 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        p.onApply();
      }}
    >
      <div className="w-full sm:w-40">
        <Select
          label={t.filters.rating}
          options={RATING_OPTIONS}
          placeholder={t.filters.all}
          value={p.rating}
          onChange={(e) => p.onRating(e.target.value)}
        />
      </div>
      <div className="w-full sm:w-44">
        <Select
          label={t.filters.reply}
          options={REPLY_OPTIONS}
          placeholder={t.filters.all}
          value={p.reply === "all" ? "" : p.reply}
          onChange={(e) => p.onReply((e.target.value || "all") as ReplyFilter)}
        />
      </div>
      <div className="w-full sm:w-80">
        <Input
          label={t.filters.productId}
          hint={t.filters.productHint}
          ltr
          value={p.productId}
          error={p.productError}
          onChange={(e) => p.onProductId(e.target.value)}
        />
      </div>
      <div className="mt-7 flex gap-2">
        <Button type="submit" variant="secondary">
          {t.filters.apply}
        </Button>
        <Button type="button" variant="ghost" onClick={p.onClear}>
          {t.filters.clear}
        </Button>
      </div>
    </form>
  );
}

export type Confirm = { id: string; kind: "review" | "reply" } | null;

export type ReviewRowsProps = {
  reviews: readonly AdminReview[];
  busyId: string | null;
  confirming: Confirm;
  /** ردیفی که ویرایشگر پاسخ در آن باز است */
  replyingId: string | null;
  replyText: string;
  replyError?: string;
  actionError?: string;
  onStartReply: (r: AdminReview) => void;
  onReplyText: (v: string) => void;
  onSaveReply: () => void;
  onCancelReply: () => void;
  onAskDelete: (id: string, kind: "review" | "reply") => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
};

export function ReviewRows(p: ReviewRowsProps) {
  if (p.reviews.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <div className="flex flex-col gap-3">
      {p.actionError && <StateMessage tone="error">{p.actionError}</StateMessage>}
      <ul className="flex flex-col gap-3">
        {p.reviews.map((r) => (
          <li key={r.id}>
            <ReviewRow review={r} {...p} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReviewRow({ review: r, ...p }: ReviewRowsProps & { review: AdminReview }) {
  const busy = p.busyId === r.id;
  const confirmingHere = p.confirming?.id === r.id ? p.confirming.kind : null;
  const replying = p.replyingId === r.id;
  const textId = `reply-${r.id}`;
  return (
    <article className="rounded-card bg-surface flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <RatingStars value={r.rating} />
        <span className="text-sm font-medium">{r.authorName || t.row.anonymous}</span>
        {r.verifiedPurchase && (
          <Badge variant="success" size="sm">
            {t.row.verified}
          </Badge>
        )}
        <time dateTime={r.createdAt} className="text-fg-muted text-xs">
          {formatReviewDate(r.createdAt)}
        </time>
      </div>
      <p className={cn("text-sm leading-8", r.comment ? "text-fg-secondary" : "text-fg-muted")}>
        {r.comment ?? t.row.noComment}
      </p>
      <div className="text-fg-muted flex flex-wrap gap-x-5 gap-y-1 text-xs">
        <span>
          {t.row.product}:{" "}
          <Link href={`/admin/products/${r.productId}`} dir="ltr" className="text-brand">
            {r.productId.slice(0, 8)}
          </Link>
        </span>
        <span>
          {t.row.user}: <span dir="ltr">{r.userId.slice(0, 8)}</span>
        </span>
      </div>

      {r.reply && !replying && (
        <div className="bg-surface-2 flex flex-col gap-1 rounded-2xl p-4 text-sm leading-7">
          <p className="text-fg font-medium">{t.row.reply}</p>
          <p className="text-fg-secondary">{r.reply.text}</p>
          <time dateTime={r.reply.repliedAt} className="text-fg-muted text-xs">
            {formatReviewDate(r.reply.repliedAt)}
          </time>
        </div>
      )}

      {replying && (
        <div className="flex flex-col gap-2">
          <label htmlFor={textId} className="text-fg-secondary text-sm">
            {t.replyField}
          </label>
          <textarea
            id={textId}
            rows={4}
            value={p.replyText}
            onChange={(e) => p.onReplyText(e.target.value)}
            aria-invalid={p.replyError ? true : undefined}
            className={cn(
              "bg-surface-2 text-fg w-full resize-y rounded-3xl border px-5 py-4 text-base leading-8",
              "focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-2",
              p.replyError ? "border-danger" : "border-line",
            )}
          />
          <p
            role={p.replyError ? "alert" : undefined}
            className={cn("px-2 text-sm", p.replyError ? "text-danger" : "text-fg-muted")}
          >
            {p.replyError ?? t.replyHint(REPLY_MAX)}
          </p>
          <div className="flex gap-2">
            <Button size="sm" disabled={busy} onClick={p.onSaveReply}>
              {busy ? t.actions.saving : t.actions.save}
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={p.onCancelReply}>
              {t.actions.cancel}
            </Button>
          </div>
        </div>
      )}

      {!replying &&
        (confirmingHere ? (
          <div className="flex flex-wrap items-center gap-2" role="group">
            <span className="text-danger text-sm">
              {confirmingHere === "reply" ? t.actions.confirmReply : t.actions.confirmReview}
            </span>
            <Button size="sm" variant="danger" disabled={busy} onClick={p.onConfirmDelete}>
              {t.actions.yes}
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={p.onCancelDelete}>
              {t.actions.cancel}
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => p.onStartReply(r)}>
              {r.reply ? t.actions.editReply : t.actions.reply}
            </Button>
            {r.reply && (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => p.onAskDelete(r.id, "reply")}
              >
                {t.actions.deleteReply}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => p.onAskDelete(r.id, "review")}
            >
              {t.actions.deleteReview}
            </Button>
          </div>
        ))}
    </article>
  );
}

export type RecalcPanelProps = {
  confirming: boolean;
  running: boolean;
  message: { tone: "ok" | "error"; text: string } | null;
  onAsk: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export function RecalcPanel(p: RecalcPanelProps) {
  const r = t.recalc;
  return (
    <section className="rounded-card bg-surface flex flex-col gap-3 p-4">
      <h3 className="font-medium">{r.title}</h3>
      <p className="text-fg-secondary text-sm leading-7">{r.text}</p>
      {p.message && (
        <p
          role={p.message.tone === "error" ? "alert" : "status"}
          className={cn("text-sm", p.message.tone === "error" ? "text-danger" : "text-ok")}
        >
          {p.message.text}
        </p>
      )}
      {p.confirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm">{r.confirm}</span>
          <Button size="sm" disabled={p.running} onClick={p.onConfirm}>
            {p.running ? r.running : r.yes}
          </Button>
          <Button size="sm" variant="ghost" disabled={p.running} onClick={p.onCancel}>
            {t.actions.cancel}
          </Button>
        </div>
      ) : (
        <div>
          <Button size="sm" variant="outline" onClick={p.onAsk}>
            {r.button}
          </Button>
        </div>
      )}
    </section>
  );
}
