import { describe, expect, it } from "vitest";
import type { ReviewDto, ReviewsPageDto } from "./dto";
import { toMyReview, toReview, toReviewsPage } from "./mappers";

const dto: ReviewDto = {
  id: "r1",
  rating: 5,
  comment: "  عالی  ",
  authorName: "سارا",
  isVerifiedPurchase: true,
  createdAt: "2026-11-27T10:00:00.000Z",
  updatedAt: "2026-11-27T10:00:00.000Z",
  reply: { text: "ممنون", repliedAt: "2026-11-27T12:00:00.000Z" },
};

describe("reviews mappers", () => {
  it("نظر را به مدل داخلی می‌برد", () => {
    const r = toReview(dto);
    expect(r.comment).toBe("عالی");
    expect(r.verifiedPurchase).toBe(true);
    expect(r.reply).toEqual({ text: "ممنون", repliedAt: "2026-11-27T12:00:00.000Z" });
  });

  it("comment، نام و پاسخ خالی null می‌مانند", () => {
    const r = toReview({ ...dto, comment: null, authorName: "  ", reply: null });
    expect(r.comment).toBeNull();
    expect(r.authorName).toBeNull();
    expect(r.reply).toBeNull();
  });

  it("صفحه: خلاصه با کلیدهای رشته‌ای و نشانگر بعدی", () => {
    const page: ReviewsPageDto = {
      summary: {
        average: 4.5,
        count: 24,
        distribution: { "1": 1, "2": 1, "3": 2, "4": 6, "5": 14 },
      },
      items: [dto],
      nextCursor: "abc",
    };
    const p = toReviewsPage(page);
    expect(p.summary.distribution[5]).toBe(14);
    expect(p.summary.distribution[1]).toBe(1);
    expect(p.summary.count).toBe(24);
    expect(p.nextCursor).toBe("abc");
    expect(p.items).toHaveLength(1);
  });

  it("بدون نظر همه‌ی سطل‌ها صفر است", () => {
    const p = toReviewsPage({
      summary: { average: 0, count: 0, distribution: {} },
      items: [],
      nextCursor: null,
    });
    expect(p.summary.distribution).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    expect(p.nextCursor).toBeNull();
  });

  it("وضعیت نظر من", () => {
    expect(toMyReview({ canReview: true, review: null })).toEqual({
      canReview: true,
      review: null,
    });
    expect(toMyReview({ canReview: false, review: dto }).review?.id).toBe("r1");
  });
});
