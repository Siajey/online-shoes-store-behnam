import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api/errors";
import { reviewsCopy as t } from "./copy";
import { isStaleReviewError, reviewMessage } from "./errors";

const err = (code: string, message = "server") =>
  new ApiRequestError({ status: 400, code, message });

describe("reviewMessage", () => {
  it("کدهای شناخته‌شده پیام فارسی ثابت می‌گیرند", () => {
    expect(reviewMessage(err("REVIEW_PURCHASE_REQUIRED"))).toBe(t.errors.purchaseRequired);
    expect(reviewMessage(err("REVIEW_ALREADY_EXISTS"))).toBe(t.errors.duplicate);
    expect(reviewMessage(err("REVIEW_VERSION_CONFLICT"))).toBe(t.errors.conflict);
  });
  it("کد ناشناخته پیام سرور را نشان می‌دهد", () => {
    expect(reviewMessage(err("SOMETHING", "پیام سرور"))).toBe("پیام سرور");
  });
  it("خطای غیر API پیام عمومی می‌دهد", () => {
    expect(reviewMessage(new Error("x"))).not.toBe("x");
  });
});

describe("isStaleReviewError", () => {
  it("تکراری، پیدا نشد و تداخل نسخه یعنی وضعیت کهنه", () => {
    expect(isStaleReviewError(err("REVIEW_ALREADY_EXISTS"))).toBe(true);
    expect(isStaleReviewError(err("REVIEW_NOT_FOUND"))).toBe(true);
    expect(isStaleReviewError(err("REVIEW_VERSION_CONFLICT"))).toBe(true);
    expect(isStaleReviewError(err("REVIEW_INVALID"))).toBe(false);
  });
});
