import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { adminReviewsCopy as t } from "../copy";
import type { AdminReview } from "../types";
import { RecalcPanel, ReviewFilters, ReviewRows, type ReviewRowsProps } from "./admin-reviews-view";

const noop = () => {};
const review = (over: Partial<AdminReview> = {}): AdminReview => ({
  id: "r1",
  rating: 4,
  comment: "کیفیت خوب بود",
  authorName: "علی",
  verifiedPurchase: true,
  createdAt: "2026-11-27T10:00:00.000Z",
  productId: "8244e923-7cfe-40f7-8850-c7bf07d43697",
  userId: "11111111-2222-3333-4444-555555555555",
  reply: null,
  ...over,
});
const rows = (over: Partial<ReviewRowsProps> = {}) =>
  renderToStaticMarkup(
    <ReviewRows
      reviews={[review()]}
      busyId={null}
      confirming={null}
      replyingId={null}
      replyText=""
      onStartReply={noop}
      onReplyText={noop}
      onSaveReply={noop}
      onCancelReply={noop}
      onAskDelete={noop}
      onConfirmDelete={noop}
      onCancelDelete={noop}
      {...over}
    />,
  );

describe("ReviewRows", () => {
  it("متن، نویسنده، نشان خریدار و کوتاه‌شده‌ی شناسه‌ها", () => {
    const out = rows();
    expect(out).toContain("کیفیت خوب بود");
    expect(out).toContain("علی");
    expect(out).toContain(t.row.verified);
    expect(out).toContain("8244e923");
    expect(out).toContain('href="/admin/products/8244e923-7cfe-40f7-8850-c7bf07d43697"');
    expect(out).toContain(t.actions.reply);
    expect(out).not.toContain(t.actions.deleteReply);
  });
  it("نظر دارای پاسخ: متن پاسخ، ویرایش و حذف پاسخ", () => {
    const out = rows({
      reviews: [review({ reply: { text: "ممنون از شما", repliedAt: "2026-11-28T00:00:00.000Z" } })],
    });
    expect(out).toContain("ممنون از شما");
    expect(out).toContain(t.actions.editReply);
    expect(out).toContain(t.actions.deleteReply);
  });
  it("بدون متن و ناشناس", () => {
    const out = rows({ reviews: [review({ comment: null, authorName: null })] });
    expect(out).toContain(t.row.noComment);
    expect(out).toContain(t.row.anonymous);
  });
  it("ویرایشگر پاسخ و خطا", () => {
    const out = rows({ replyingId: "r1", replyText: "سلام", replyError: t.errors.required });
    expect(out).toContain("<textarea");
    expect(out).toContain(t.actions.save);
    expect(out).toContain(t.errors.required);
    expect(out).not.toContain(t.actions.deleteReview);
  });
  it("تأیید حذف نظر و پاسخ", () => {
    expect(rows({ confirming: { id: "r1", kind: "review" } })).toContain(t.actions.confirmReview);
    expect(rows({ confirming: { id: "r1", kind: "reply" } })).toContain(t.actions.confirmReply);
  });
  it("لیست خالی و خطای عملیات", () => {
    expect(rows({ reviews: [] })).toContain(t.empty);
    expect(rows({ actionError: "ناموفق" })).toContain("ناموفق");
  });
});

describe("ReviewFilters و RecalcPanel", () => {
  it("فیلترها: امتیاز، وضعیت پاسخ، شناسه‌ی کالا", () => {
    const out = renderToStaticMarkup(
      <ReviewFilters
        rating=""
        reply="all"
        productId=""
        productError={t.filters.badProduct}
        onRating={noop}
        onReply={noop}
        onProductId={noop}
        onApply={noop}
        onClear={noop}
      />,
    );
    expect(out).toContain(t.filters.withoutReply);
    expect(out).toContain(t.filters.star(5));
    expect(out).toContain(t.filters.badProduct);
    expect(out).toContain(t.filters.apply);
  });
  it("بازمحاسبه: دکمه، تأیید و پیام", () => {
    const base = { running: false, message: null, onAsk: noop, onConfirm: noop, onCancel: noop };
    expect(renderToStaticMarkup(<RecalcPanel {...base} confirming={false} />)).toContain(
      t.recalc.button,
    );
    expect(renderToStaticMarkup(<RecalcPanel {...base} confirming />)).toContain(t.recalc.confirm);
    const out = renderToStaticMarkup(
      <RecalcPanel {...base} confirming={false} message={{ tone: "ok", text: t.recalc.done(3) }} />,
    );
    expect(out).toContain('role="status"');
  });
});
