import { describe, expect, it } from "vitest";
import type { SiteSettings } from "@/features/settings/types";
import { heroSlidesFrom } from "./hero-image";
import { activeSlides } from "./hero-slides";

const fallback = activeSlides();
const settings = (n: number): SiteSettings => ({
  hero: {
    slides: Array.from({ length: n }, (_, i) => ({
      id: `s${i}`,
      imageUrl: `https://cdn.test/${i}.webp`,
      altText: i === 0 ? "حراج" : null,
      title: `عنوان ${i}`,
      subtitle: i === 0 ? "زیر" : null,
      ctaLabel: i === 0 ? "خرید" : null,
      ctaHref: i === 0 ? "/products" : null,
    })),
  },
});

describe("heroSlidesFrom", () => {
  it("بدون تنظیمات یا بدون اسلاید، پیش‌فرض را برمی‌گرداند", () => {
    expect(heroSlidesFrom(null, fallback)).toEqual(fallback);
    expect(heroSlidesFrom(settings(0), fallback)).toEqual(fallback);
  });
  it("اسلایدهای سرور را به ترتیب نمایش می‌دهد", () => {
    const out = heroSlidesFrom(settings(3), fallback);
    expect(out.map((s) => s.id)).toEqual(["s0", "s1", "s2"]);
    expect(out[0]).toMatchObject({
      title: "عنوان 0",
      sub: "زیر",
      cta: "خرید",
      href: "/products",
      bgAlt: "حراج",
      bg: { desktop: "https://cdn.test/0.webp", mobile: "https://cdn.test/0.webp" },
    });
  });
  it("فیلد اختیاری خالی رشته‌ی خالی می‌شود و بدون متن جایگزین تزئینی است", () => {
    const s = heroSlidesFrom(settings(3), fallback)[1];
    expect([s.eyebrow, s.sub, s.cta, s.href]).toEqual(["", "", "", ""]);
    expect(s.bgAlt).toBeUndefined();
  });
  it("ورودی پیش‌فرض را تغییر نمی‌دهد", () => {
    heroSlidesFrom(settings(3), fallback);
    expect(fallback[0].bg).toBeUndefined();
  });
});
