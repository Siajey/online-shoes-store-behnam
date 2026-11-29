import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { activeSlides } from "../hero-slides";
import { HeroView } from "./hero-view";

const noop = () => {};
const base = activeSlides()[0];
const html = (bgAlt?: string) =>
  renderToStaticMarkup(
    <HeroView
      slides={[{ ...base, bg: { desktop: "/d.webp", mobile: "/m.webp" }, bgAlt }]}
      index={0}
      onSelect={noop}
      onPrev={noop}
      onNext={noop}
    />,
  );

describe("HeroView: متن جایگزین تصویر", () => {
  it("bgAlt روی تصویر پس‌زمینه می‌نشیند", () => {
    expect(html("حراج تابستانی")).toContain('alt="حراج تابستانی"');
  });
  it("بدون bgAlt تصویر تزئینی است", () => {
    expect(html()).toContain('alt=""');
  });
});
