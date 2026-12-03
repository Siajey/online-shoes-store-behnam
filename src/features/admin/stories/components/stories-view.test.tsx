import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminStory } from "../types";
import { StoryList } from "./stories-view";

const story: AdminStory = {
  id: "1",
  title: "تازه‌ها",
  caption: null,
  imageUrl: "https://cdn.example.com/s.webp",
  ctaLabel: null,
  ctaHref: null,
  startsAt: "2026-12-03T05:30:00.000Z",
  expiresAt: "2026-12-04T05:30:00.000Z",
  status: "active",
  isActive: true,
  position: 0,
  views: 128,
  likes: 17,
};
const noop = () => {};
const render = (s: AdminStory, confirming: string | null = null) =>
  renderToStaticMarkup(
    <StoryList
      items={[s]}
      confirmingId={confirming}
      busyId={null}
      viewersOpenId={null}
      renderViewers={() => null}
      onEdit={noop}
      onToggleActive={noop}
      onToggleViewers={noop}
      onAskDelete={noop}
      onConfirmDelete={noop}
    />,
  );

describe("StoryList (ادمین)", () => {
  it("عنوان، وضعیت و آمار را نشان می‌دهد", () => {
    const html = render(story);
    expect(html).toContain("تازه‌ها");
    expect(html).toContain("فعال");
    expect(html).toContain("۱۲۸");
    expect(html).toContain("۱۷");
    expect(html).toContain("پنهان‌سازی");
  });

  it("استوری پنهان دکمه‌ی فعال‌سازی دارد", () => {
    const html = render({ ...story, isActive: false, status: "hidden" });
    expect(html).toContain("فعال‌سازی");
  });

  it("حذف دومرحله‌ای است", () => {
    expect(render(story, "1")).toContain("برای همیشه حذف شود");
    expect(render(story)).not.toContain("برای همیشه حذف شود");
  });
});
