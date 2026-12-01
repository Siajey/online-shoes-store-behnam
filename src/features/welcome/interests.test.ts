import { describe, expect, it } from "vitest";
import { interestHref, nextIndex } from "./interests";

describe("interestHref", () => {
  it("عبارت فارسی کدگذاری می‌شود", () => {
    expect(interestHref("دویدن")).toBe(`/products?q=${encodeURIComponent("دویدن")}`);
    expect(interestHref("a b")).toBe("/products?q=a%20b");
  });
});

describe("nextIndex", () => {
  it("حلقه‌ای جلو می‌رود", () => {
    expect(nextIndex(0, 4)).toBe(1);
    expect(nextIndex(3, 4)).toBe(0);
    expect(nextIndex(0, 1)).toBe(0);
    expect(nextIndex(2, 0)).toBe(0);
  });
});
