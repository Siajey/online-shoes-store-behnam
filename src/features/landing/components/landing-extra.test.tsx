import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { landingCopy } from "../copy";
import { OfferBanner } from "./offer-banner";

describe("OfferBanner", () => {
  const out = renderToStaticMarkup(<OfferBanner />);
  it("فقط در دسکتاپ دیده می‌شود و به لیست ارزان‌ترین‌ها می‌رود", () => {
    expect(out).toContain("hidden");
    expect(out).toContain("lg:block");
    expect(out).toContain('href="/products?sort=price-asc"');
    expect(out).toContain(landingCopy.offerTitle);
  });
  it("عدد تخفیف جعلی ندارد", () => {
    expect(out).not.toMatch(/٪|%/);
  });
});
