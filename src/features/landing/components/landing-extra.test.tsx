import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { landingCopy } from "../copy";
import { OfferBanner } from "./offer-banner";

describe("OfferBanner", () => {
  const out = renderToStaticMarkup(<OfferBanner />);
  it("در همه‌ی اندازه‌ها دیده می‌شود و به همه‌ی محصولات و ارزان‌ترین‌ها لینک دارد", () => {
    expect(out).not.toContain("lg:block");
    expect(out).toContain('href="/products"');
    expect(out).toContain('href="/products?sort=price-asc"');
    expect(out).toContain(landingCopy.offerTitle);
  });
  it("تزئین‌ها برای صفحه‌خوان پنهان و انیمیشن با کاهش حرکت خاموش می‌شود", () => {
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain("motion-reduce:animate-none");
    expect(out).not.toMatch(/class="[^"]*(\s|")(ml|mr|pl|pr|left|right)-/);
  });
  it("عدد تخفیف جعلی ندارد", () => {
    expect(out).not.toMatch(/[0-9۰-۹]\s*[٪%]|٪/);
  });
});
