import { describe, expect, it } from "vitest";
import { isSafeHref } from "./href";
import { classifyGesture, tapAction } from "./tap-zone";

describe("tapAction (راست‌به‌چپ)", () => {
  it("لبه‌ی چپ بعدی، لبه‌ی راست قبلی، وسط بعدی", () => {
    expect(tapAction(0.1)).toBe("next");
    expect(tapAction(0.9)).toBe("prev");
    expect(tapAction(0.5)).toBe("next");
  });
  it("در چپ‌به‌راست برعکس است", () => {
    expect(tapAction(0.1, false)).toBe("prev");
    expect(tapAction(0.9, false)).toBe("next");
  });
});

describe("isSafeHref", () => {
  it("مسیر نسبی و http/https مجاز، بقیه رد", () => {
    expect(isSafeHref("/products?tag=newest")).toBe(true);
    expect(isSafeHref("https://example.com/a")).toBe(true);
    expect(isSafeHref("//evil.com")).toBe(false);
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("")).toBe(false);
    expect(isSafeHref("/" + "a".repeat(500))).toBe(false);
  });
});

describe("classifyGesture", () => {
  it("ضربه، کشیدن به بالا و پایین را تشخیص می‌دهد", () => {
    expect(classifyGesture(2, 3, 100)).toBe("tap");
    expect(classifyGesture(0, -90, 300)).toBe("swipe-up");
    expect(classifyGesture(0, 120, 300)).toBe("swipe-down");
  });
  it("نگه‌داشتن طولانی یا کشیدن افقی ضربه نیست", () => {
    expect(classifyGesture(0, 0, 600)).toBe("none");
    expect(classifyGesture(80, -70, 200)).toBe("none");
  });
});
