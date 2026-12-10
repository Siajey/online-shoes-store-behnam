import { describe, expect, it } from "vitest";
import { categoryImageSrc } from "./fallback-images";

describe("categoryImageSrc", () => {
  it("تصویر آپلودشده‌ی ادمین اولویت دارد", () => {
    expect(categoryImageSrc({ slug: "running-shoes", imageUrl: "https://cdn.test/a.webp" })).toBe(
      "https://cdn.test/a.webp",
    );
  });
  it("بدون تصویر، پیش‌فرض دسته‌های شناخته‌شده را می‌دهد", () => {
    expect(categoryImageSrc({ slug: "running-shoes" })).toBe("/categories/running-shoes.webp");
    expect(categoryImageSrc({ slug: "waterproof-gore-tex-shoes", imageUrl: "" })).toBe(
      "/categories/waterproof-gore-tex-shoes.webp",
    );
  });
  it("دسته‌ی ناشناخته بدون تصویر undefined است", () => {
    expect(categoryImageSrc({ slug: "accessories" })).toBeUndefined();
  });
});
