import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Story } from "../types";
import { StoryBarView } from "./story-bar";

const story = (id: string, title: string | null): Story => ({
  id,
  title,
  caption: null,
  imageUrl: "https://cdn.example.com/s.webp",
  ctaLabel: null,
  ctaHref: null,
  startsAt: "2026-12-03T00:00:00Z",
  expiresAt: "2026-12-04T00:00:00Z",
});
const noop = () => {};

describe("StoryBarView", () => {
  it("برای هر استوری یک دکمه با برچسب دارد", () => {
    const html = renderToStaticMarkup(
      <StoryBarView
        stories={[story("1", "تازه‌ها"), story("2", null)]}
        seen={new Set()}
        onOpen={noop}
      />,
    );
    expect(html.match(/<button/g)).toHaveLength(2);
    expect(html).toContain("نمایش استوری: تازه‌ها");
    expect(html).toContain("نمایش استوری: استوری");
  });

  it("دیده‌نشده حلقه‌ی رنگی و دیده‌شده حلقه‌ی خاکستری دارد", () => {
    const html = renderToStaticMarkup(
      <StoryBarView
        stories={[story("1", "الف"), story("2", "ب")]}
        seen={new Set(["2"])}
        onOpen={noop}
      />,
    );
    expect(html.match(/data-seen="false"/g)).toHaveLength(1);
    expect(html.match(/data-seen="true"/g)).toHaveLength(1);
  });

  it("شمارش معکوس فقط برای دیده‌نشده‌ی نزدیک به انقضا نشان داده می‌شود", () => {
    const now = Date.parse("2026-12-03T22:00:00Z");
    const html = renderToStaticMarkup(
      <StoryBarView
        stories={[story("1", "الف"), story("2", "ب")]}
        seen={new Set(["2"])}
        onOpen={noop}
        now={now}
      />,
    );
    expect(html.match(/ساعت مانده/g)).toHaveLength(1);
    const none = renderToStaticMarkup(
      <StoryBarView stories={[story("1", "الف")]} seen={new Set()} onOpen={noop} />,
    );
    expect(none).not.toContain("مانده");
  });

  it("کلاس فیزیکی چپ/راست ندارد", () => {
    const html = renderToStaticMarkup(
      <StoryBarView stories={[story("1", "الف")]} seen={new Set()} onOpen={noop} />,
    );
    expect(html).not.toMatch(/class="[^"]*\b(ml|mr|pl|pr|left|right)-/);
  });
});
