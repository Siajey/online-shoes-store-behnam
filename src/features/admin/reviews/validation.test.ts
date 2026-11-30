import { describe, expect, it } from "vitest";
import { REPLY_MAX, isUuid, validateReply } from "./validation";

describe("validateReply", () => {
  it("متن تمیز می‌شود", () => {
    expect(validateReply("  ممنون  ")).toEqual({ ok: true, value: "ممنون" });
  });
  it("خالی و بلند رد می‌شود", () => {
    expect(validateReply("   ")).toEqual({ ok: false, error: "required" });
    expect(validateReply("ا".repeat(REPLY_MAX + 1))).toEqual({ ok: false, error: "tooLong" });
    expect(validateReply("ا".repeat(REPLY_MAX)).ok).toBe(true);
  });
});

describe("isUuid", () => {
  it("UUID معتبر و نامعتبر", () => {
    expect(isUuid("8244e923-7cfe-40f7-8850-c7bf07d43697")).toBe(true);
    expect(isUuid(" 8244e923-7cfe-40f7-8850-c7bf07d43697 ")).toBe(true);
    expect(isUuid("abc")).toBe(false);
    expect(isUuid("")).toBe(false);
  });
});
