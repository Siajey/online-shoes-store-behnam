import { describe, expect, it } from "vitest";
import { brandHref, repeatCount, wrapPosition } from "./slider";

describe("brandHref", () => {
  it("slug به فیلتر برند تبدیل می‌شود", () => {
    expect(brandHref("nike")).toBe("/products?brand=nike");
    expect(brandHref("new balance")).toBe("/products?brand=new%20balance");
  });
});

describe("repeatCount", () => {
  it("برای برندهای کم بیشتر تکرار می‌شود", () => {
    expect(repeatCount(0)).toBe(0);
    expect(repeatCount(3)).toBe(4);
    expect(repeatCount(11)).toBe(2);
    expect(repeatCount(40)).toBe(1);
  });
});

describe("wrapPosition", () => {
  it("داخل بازه تغییر نمی‌کند", () => {
    expect(wrapPosition(1000, 1000)).toBe(1000);
    expect(wrapPosition(500, 1000)).toBe(500);
    expect(wrapPosition(1499, 1000)).toBe(1499);
  });
  it("بیرون از بازه یک نسخه جابه‌جا می‌شود", () => {
    expect(wrapPosition(1500, 1000)).toBe(500);
    expect(wrapPosition(1800, 1000)).toBe(800);
    expect(wrapPosition(499, 1000)).toBe(1499);
    expect(wrapPosition(0, 1000)).toBe(1000);
  });
  it("عرض نامعتبر را دست نمی‌زند", () => {
    expect(wrapPosition(50, 0)).toBe(50);
  });
});
