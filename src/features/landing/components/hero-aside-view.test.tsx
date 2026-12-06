import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ProductTile } from "../hero-aside";
import { activeSlides } from "../hero-slides";
import { HeroView } from "./hero-view";

const noop = () => {};
const tile: ProductTile = {
  kind: "product",
  id: "hot-1",
  eyebrow: "خبر داغ · تخفیف ویژه",
  title: "کفش آزمایشی",
  price: 700000,
  originalPrice: 1000000,
  discountLabel: "۳۰٪ تخفیف",
  imageUrl: "https://img.test/a.webp",
  href: "/products/a",
  cta: "دیدن محصول",
  tone: "brand",
};

describe("HeroView: کارت محصول کنار اسلایدر", () => {
  const html = renderToStaticMarkup(
    <HeroView
      slides={activeSlides()}
      index={0}
      onSelect={noop}
      onPrev={noop}
      onNext={noop}
      aside={[tile]}
    />,
  );
  it("نام، لینک و برچسب تخفیف را نشان می‌دهد", () => {
    expect(html).toContain("کفش آزمایشی");
    expect(html).toContain('href="/products/a"');
    expect(html).toContain("۳۰٪ تخفیف");
    expect(html).toContain("خبر داغ");
  });
  it("قیمت قبل از تخفیف خط می‌خورد", () => {
    expect(html).toContain("line-through");
  });
});
