import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ImagePlaceholder } from "./image-placeholder";
import { SmartImage, SmartImg } from "./smart-image";

describe("جای‌نگهدار تصویر", () => {
  it("SmartImage تا رسیدن تصویر جای‌نگهدار در حال بارگذاری را کنار تصویر می‌گذارد", () => {
    const out = renderToStaticMarkup(
      <SmartImage src="/a.png" alt="کفش" unoptimized sizes="100px" />,
    );
    expect(out).toContain('data-image-placeholder="loading"');
    expect(out).toContain('alt="کفش"');
    expect(out).toContain('aria-hidden="true"');
  });

  it("SmartImg هم همین‌طور است", () => {
    const out = renderToStaticMarkup(<SmartImg src="/b.png" alt="بنر" />);
    expect(out).toContain('data-image-placeholder="loading"');
    expect(out).toContain('alt="بنر"');
  });

  it("ImagePlaceholder بدون loading چشمک نمی‌زند", () => {
    const out = renderToStaticMarkup(<ImagePlaceholder />);
    expect(out).toContain('data-image-placeholder="empty"');
    expect(out).not.toContain("animate-pulse");
  });
});
