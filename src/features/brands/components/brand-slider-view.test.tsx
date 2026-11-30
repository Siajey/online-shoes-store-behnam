import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Brand } from "../types";
import { brandsCopy as t } from "../copy";
import { BrandSliderView } from "./brand-slider-view";

const noop = () => {};
const brands: Brand[] = [
  { id: "1", name: "نایک", slug: "nike", logoUrl: "https://cdn.test/nike.png" },
  { id: "2", name: "پوما", slug: "puma", logoUrl: null },
];
const html = () =>
  renderToStaticMarkup(
    <BrandSliderView brands={brands} scrollerRef={null} events={{}} onPrev={noop} onNext={noop} />,
  );

describe("BrandSliderView", () => {
  it("هر برند لینک به محصولات همان برند است", () => {
    const out = html();
    expect(out).toContain('href="/products?brand=nike"');
    expect(out).toContain('href="/products?brand=puma"');
    expect(out).toContain(t.link("نایک"));
  });
  it("لوگو نمایش داده می‌شود و بدون لوگو حرف اول نام", () => {
    const out = html();
    expect(out).toContain('src="https://cdn.test/nike.png"');
    expect(out).toContain(">پ<");
  });
  it("سه نسخه برای حلقه؛ فقط نسخه‌ی وسط برای فناوری کمکی و کیبورد باز است", () => {
    const out = html();
    expect(out.match(/<ul/g)?.length).toBe(3);
    expect(out.match(/aria-hidden="true"/g)?.length).toBe(2);
    expect(out).toContain('tabindex="-1"');
  });
  it("دکمه‌های قبلی و بعدی دارد", () => {
    const out = html();
    expect(out).toContain(t.prev);
    expect(out).toContain(t.next);
  });
});
