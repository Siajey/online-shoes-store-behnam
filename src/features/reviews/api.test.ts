import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { createReview, deleteReview, editReview, getMyReview, listProductReviews } from "./api";

vi.mock("@/lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const reviewDto = {
  id: "r1",
  rating: 4,
  comment: "خوب",
  authorName: null,
  isVerifiedPurchase: false,
  createdAt: "x",
  updatedAt: "x",
  reply: null,
};

beforeEach(() => Object.values(api).forEach((fn) => vi.mocked(fn).mockReset()));

describe("reviews api", () => {
  it("فهرست: مسیر، اندازه‌ی صفحه، فیلتر امتیاز و cursor", async () => {
    vi.mocked(api.get).mockResolvedValue(
      ok({
        summary: { average: 0, count: 0, distribution: {} },
        items: [],
        nextCursor: null,
      }) as never,
    );
    await listProductReviews("p 1", { rating: 5, cursor: "c1" });
    const [path, opts] = vi.mocked(api.get).mock.calls[0] as unknown as [
      string,
      { query: Record<string, unknown>; csrf?: boolean },
    ];
    expect(path).toBe("/products/p%201/reviews");
    expect(opts.query).toMatchObject({ pageSize: 10, rating: 5, nextCursor: "c1" });
    expect(opts.csrf).toBeUndefined();
  });

  it("نظر من: مسیر /me", async () => {
    vi.mocked(api.get).mockResolvedValue(ok({ canReview: true, review: null }) as never);
    const state = await getMyReview("p1");
    expect(vi.mocked(api.get).mock.calls[0][0]).toBe("/products/p1/reviews/me");
    expect(state).toEqual({ canReview: true, review: null });
  });

  it("ثبت: POST با CSRF و بدنه", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(reviewDto) as never);
    const r = await createReview("p1", { rating: 4, comment: "خوب" });
    expect(vi.mocked(api.post)).toHaveBeenCalledWith("/products/p1/reviews", {
      csrf: true,
      body: { rating: 4, comment: "خوب" },
    });
    expect(r.id).toBe("r1");
  });

  it("ویرایش: PATCH با CSRF", async () => {
    vi.mocked(api.patch).mockResolvedValue(ok(reviewDto) as never);
    await editReview("r1", { rating: 3, comment: null });
    expect(vi.mocked(api.patch)).toHaveBeenCalledWith("/reviews/r1", {
      csrf: true,
      body: { rating: 3, comment: null },
    });
  });

  it("حذف: DELETE با CSRF", async () => {
    vi.mocked(api.delete).mockResolvedValue(ok(null) as never);
    await deleteReview("r1");
    expect(vi.mocked(api.delete)).toHaveBeenCalledWith("/reviews/r1", { csrf: true });
  });
});
