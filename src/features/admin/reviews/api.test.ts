import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api/errors";
import {
  deleteAdminReview,
  deleteReviewReply,
  listAdminReviews,
  recalculateRatings,
  replyToReview,
} from "./api";
import { adminReviewsCopy as t } from "./copy";
import { adminReviewError, isStaleAdminReviewError } from "./errors";

vi.mock("@/lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const PID = "8244e923-7cfe-40f7-8850-c7bf07d43697";
const dto = (over = {}) => ({
  id: "r1",
  rating: 5,
  comment: " عالی ",
  authorName: null,
  isVerifiedPurchase: true,
  createdAt: "2026-11-27T10:00:00.000Z",
  updatedAt: "2026-11-27T10:00:00.000Z",
  reply: null,
  productId: PID,
  userId: "u1",
  ...over,
});

beforeEach(() => Object.values(api).forEach((fn) => vi.mocked(fn).mockReset()));

describe("admin reviews api", () => {
  it("فهرست: فیلترها به query تبدیل می‌شود و داده map می‌شود", async () => {
    vi.mocked(api.get).mockResolvedValue(
      ok({
        items: [
          dto({ reply: { text: "ممنون", repliedAt: "2026-11-28T00:00:00.000Z", repliedBy: "a" } }),
        ],
        nextCursor: "c2",
      }) as never,
    );
    const page = await listAdminReviews({ rating: 4, reply: "without", productId: PID }, "c1");
    const [url, opts] = vi.mocked(api.get).mock.calls[0] as [
      string,
      { query: Record<string, unknown> },
    ];
    expect(url).toBe("/admin/reviews");
    expect(opts.query).toMatchObject({
      pageSize: 20,
      nextCursor: "c1",
      rating: 4,
      hasReply: "false",
      productId: PID,
    });
    expect(page.nextCursor).toBe("c2");
    expect(page.items[0]).toMatchObject({ comment: "عالی", verifiedPurchase: true });
    expect(page.items[0].reply).toEqual({ text: "ممنون", repliedAt: "2026-11-28T00:00:00.000Z" });
  });
  it("بدون فیلتر چیزی نمی‌فرستد و productId نامعتبر حذف می‌شود", async () => {
    vi.mocked(api.get).mockResolvedValue(ok({ items: [], nextCursor: null }) as never);
    await listAdminReviews({ rating: null, reply: "all", productId: "abc" });
    const opts = vi.mocked(api.get).mock.calls[0][1] as { query: Record<string, unknown> };
    expect(opts.query.rating).toBeUndefined();
    expect(opts.query.hasReply).toBeUndefined();
    expect(opts.query.productId).toBeUndefined();
    expect(opts.query.nextCursor).toBeUndefined();
  });
  it("پاسخ: PUT با CSRF", async () => {
    vi.mocked(api.put).mockResolvedValue(
      ok(dto({ reply: { text: "x", repliedAt: "2026-11-28T00:00:00.000Z" } })) as never,
    );
    const r = await replyToReview("r/1", "x");
    expect(vi.mocked(api.put)).toHaveBeenCalledWith("/admin/reviews/r%2F1/reply", {
      csrf: true,
      body: { text: "x" },
    });
    expect(r.reply?.text).toBe("x");
  });
  it("حذف پاسخ، حذف نظر و بازمحاسبه", async () => {
    vi.mocked(api.delete)
      .mockResolvedValueOnce(ok(dto()) as never)
      .mockResolvedValueOnce(ok(null) as never);
    expect((await deleteReviewReply("r1")).reply).toBeNull();
    await deleteAdminReview("r1");
    expect(vi.mocked(api.delete).mock.calls[0]).toEqual([
      "/admin/reviews/r1/reply",
      { csrf: true },
    ]);
    expect(vi.mocked(api.delete).mock.calls[1]).toEqual(["/admin/reviews/r1", { csrf: true }]);
    vi.mocked(api.post).mockResolvedValue(ok({ products: 42 }) as never);
    expect(await recalculateRatings()).toBe(42);
    expect(vi.mocked(api.post)).toHaveBeenCalledWith("/admin/reviews/recalculate-ratings", {
      csrf: true,
    });
  });
});

describe("adminReviewError", () => {
  const err = (code: string, message = "سرور") =>
    new ApiRequestError({ status: 404, code, message });
  it("کدهای شناخته‌شده و کهنگی", () => {
    expect(adminReviewError(err("REVIEW_NOT_FOUND"))).toBe(t.errors.notFound);
    expect(adminReviewError(err("REVIEW_REPLY_NOT_FOUND"))).toBe(t.errors.replyNotFound);
    expect(adminReviewError(err("X", "پیام"))).toBe("پیام");
    expect(adminReviewError(new Error("x"))).toBe(t.errors.generic);
    expect(isStaleAdminReviewError(err("REVIEW_NOT_FOUND"))).toBe(true);
    expect(isStaleAdminReviewError(err("REVIEW_INVALID"))).toBe(false);
  });
});
