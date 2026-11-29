import { describe, expect, it } from "vitest";
import { withHeroImage } from "./hero-image";
import { activeSlides } from "./hero-slides";

const slides = activeSlides();

describe("withHeroImage", () => {
  it("بدون تصویر اسلایدها را عوض نمی‌کند", () => {
    expect(withHeroImage(slides, null)).toEqual(slides);
    expect(withHeroImage(slides, { imageUrl: null, altText: "x" })).toEqual(slides);
  });

  it("تصویر را پس‌زمینه‌ی اسلاید اول می‌کند و بقیه را نگه می‌دارد", () => {
    const out = withHeroImage(slides, { imageUrl: "https://cdn.test/h.webp", altText: "حراج" });
    expect(out).toHaveLength(slides.length);
    expect(out[0].bg).toEqual({
      desktop: "https://cdn.test/h.webp",
      mobile: "https://cdn.test/h.webp",
    });
    expect(out[0].bgAlt).toBe("حراج");
    expect(out[0].title).toBe(slides[0].title);
    expect(out[1]).toEqual(slides[1]);
  });

  it("ورودی را تغییر نمی‌دهد", () => {
    withHeroImage(slides, { imageUrl: "https://cdn.test/h.webp", altText: null });
    expect(slides[0].bg).toBeUndefined();
  });

  it("بدون اسلاید خالی برمی‌گردد", () => {
    expect(withHeroImage([], { imageUrl: "https://cdn.test/h.webp", altText: null })).toEqual([]);
  });
});
