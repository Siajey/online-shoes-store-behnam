import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { aboutCopy } from "../copy";
import { AboutView } from "./about-view";

const html = renderToStaticMarkup(<AboutView />);

describe("AboutView", () => {
  it("یک h1 و تیتر همه‌ی بخش‌ها را دارد", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    for (const s of aboutCopy.sections) expect(html).toContain(s.title);
  });

  it("همه‌ی عکس‌ها alt دارند و امضا و دکمه‌ی محصولات هست", () => {
    const count = aboutCopy.sections.reduce((n, s) => n + s.photos.length, 1);
    expect(html.match(/<img/g)).toHaveLength(count);
    expect(html).not.toMatch(/<img(?![^>]*alt="[^"]+")/);
    expect(html).toContain(aboutCopy.signature);
    expect(html).toMatch(/<a[^>]*href="\/products"/);
  });

  it("کلاس فیزیکی چپ/راست ندارد", () => {
    expect(html).not.toMatch(/class="[^"]*\b(ml|mr|pl|pr|left|right)-/);
  });
});
