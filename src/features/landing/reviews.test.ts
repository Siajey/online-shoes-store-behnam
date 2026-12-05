import { describe, expect, it } from "vitest";
import type { Rating, Review } from "@/features/reviews/types";
import { pickShowcaseReviews, type ShowcaseEntry } from "./reviews";

const entry = (
  productId: string,
  id: string,
  rating: Rating,
  comment: string | null,
  createdAt = "2026-11-01T10:00:00.000Z",
): ShowcaseEntry => ({
  product: { id: productId, name: productId, slug: productId },
  review: {
    id,
    rating,
    comment,
    authorName: null,
    verifiedPurchase: false,
    createdAt,
    updatedAt: createdAt,
    reply: null,
  } satisfies Review,
});

describe("pickShowcaseReviews", () => {
  it("نظر بدون متن و امتیاز کمتر از ۴ را کنار می‌گذارد", () => {
    const out = pickShowcaseReviews([
      entry("a", "1", 5, null),
      entry("a", "2", 3, "متوسط"),
      entry("a", "3", 5, "   "),
      entry("a", "4", 4, "خوب بود"),
    ]);
    expect(out.map((e) => e.review.id)).toEqual(["4"]);
  });

  it("اول از هر کالا یکی و بعد بقیه، با سقف", () => {
    const out = pickShowcaseReviews(
      [
        entry("a", "a1", 5, "x", "2026-11-03T00:00:00.000Z"),
        entry("a", "a2", 5, "x", "2026-11-02T00:00:00.000Z"),
        entry("b", "b1", 4, "x"),
        entry("c", "c1", 4, "x"),
      ],
      3,
    );
    expect(out.map((e) => e.review.id)).toEqual(["a1", "b1", "c1"]);
  });

  it("در امتیاز برابر جدیدتر جلوتر است", () => {
    const out = pickShowcaseReviews([
      entry("a", "old", 5, "x", "2026-10-01T00:00:00.000Z"),
      entry("b", "new", 5, "x", "2026-11-01T00:00:00.000Z"),
    ]);
    expect(out.map((e) => e.review.id)).toEqual(["new", "old"]);
  });

  it("فهرست خالی خالی می‌دهد", () => {
    expect(pickShowcaseReviews([])).toEqual([]);
  });
});
