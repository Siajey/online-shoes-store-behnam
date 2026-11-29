import { describe, expect, it } from "vitest";
import { buildReviewInput, formatReviewDate, isRating, toRating, validateReview } from "./reviews";

const msgs = { rating: "r", commentLong: "long", displayNameLong: "name" };

describe("validateReview", () => {
  it("فقط امتیاز کافی است؛ متن و نام اختیاری‌اند", () => {
    expect(validateReview({ rating: 4, comment: "", displayName: "" }, msgs)).toBeNull();
  });
  it("بدون امتیاز خطا می‌دهد", () => {
    expect(validateReview({ rating: null, comment: "", displayName: "" }, msgs)).toEqual({
      rating: "r",
    });
  });
  it("متن بیش از ۲۰۰۰ و نام بیش از ۴۰ نویسه نامعتبر است (فاصله‌ها حساب نمی‌شوند)", () => {
    const e = validateReview(
      { rating: 3, comment: "ا".repeat(2001), displayName: "ب".repeat(41) },
      msgs,
    );
    expect(e).toEqual({ comment: "long", displayName: "name" });
    expect(
      validateReview({ rating: 3, comment: `  ${"ا".repeat(2000)}  `, displayName: "" }, msgs),
    ).toBeNull();
  });
});

describe("buildReviewInput", () => {
  const values = { rating: 5 as const, comment: "  خوب بود  ", displayName: "  " };
  it("ثبت: فیلد خالی فرستاده نمی‌شود و متن trim می‌شود", () => {
    expect(buildReviewInput(values, "create")).toEqual({ rating: 5, comment: "خوب بود" });
  });
  it("ویرایش: فیلد خالی null می‌شود تا سرور پاک کند", () => {
    expect(buildReviewInput(values, "edit")).toEqual({
      rating: 5,
      comment: "خوب بود",
      displayName: null,
    });
  });
});

describe("rating", () => {
  it("isRating فقط ۱ تا ۵", () => {
    expect(isRating(3)).toBe(true);
    expect(isRating(0)).toBe(false);
    expect(isRating("3")).toBe(false);
  });
  it("toRating به بازه‌ی ۱ تا ۵ می‌رساند", () => {
    expect(toRating(0)).toBe(1);
    expect(toRating(7)).toBe(5);
    expect(toRating(3.6)).toBe(4);
  });
});

describe("formatReviewDate", () => {
  it("تاریخ فارسی و مقدار نامعتبر خالی", () => {
    expect(formatReviewDate("2026-10-01T00:00:00.000Z")).toMatch(/[۰-۹]/);
    expect(formatReviewDate("x")).toBe("");
  });
});
