import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { activeSlides, type HeroSlide } from "../hero-slides";
import { HeroView } from "./hero-view";

const noop = () => {};
const base = activeSlides()[0];
const html = (over: Partial<HeroSlide> = {}) =>
  renderToStaticMarkup(
    <HeroView
      slides={[{ ...base, bg: { desktop: "/d.webp", mobile: "/m.webp" }, ...over }]}
      index={0}
      onSelect={noop}
      onPrev={noop}
      onNext={noop}
    />,
  );

describe("HeroView: متن جایگزین تصویر", () => {
  it("bgAlt روی تصویر پس‌زمینه می‌نشیند", () => {
    expect(html({ bgAlt: "حراج تابستانی" })).toContain('alt="حراج تابستانی"');
  });
  it("بدون bgAlt تصویر تزئینی است", () => {
    expect(html({ bgAlt: undefined })).toContain('alt=""');
  });
});

describe("HeroView: اسلاید سرور با فیلدهای اختیاری خالی", () => {
  const bare = { eyebrow: "", sub: "", cta: "", href: "", title: "فقط عنوان" };
  it("بدون زیرعنوان، برچسب و دکمه فقط عنوان نمایش داده می‌شود", () => {
    const out = html(bare);
    expect(out).toContain("فقط عنوان");
    expect(out).not.toContain(base.cta);
    expect(out).not.toContain(base.sub);
    expect(out).not.toContain(base.eyebrow);
  });
  it("دکمه‌ی کامل نمایش داده می‌شود", () => {
    const out = html({ ...bare, cta: "خرید کن", href: "/products?tag=x" });
    expect(out).toContain("خرید کن");
    expect(out).toContain('href="/products?tag=x"');
  });
});
