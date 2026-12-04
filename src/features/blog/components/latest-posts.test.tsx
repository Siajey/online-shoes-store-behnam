import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { BlogPostSummary } from "../types";
import { LatestPostsView } from "./latest-posts";

const post = (id: string): BlogPostSummary => ({
  id,
  title: `مقاله ${id}`,
  slug: `post-${id}`,
  excerpt: "خلاصه",
  readingMinutes: 2,
  coverImageUrl: null,
  tags: [],
  publishedAt: "2026-12-01T10:00:00.000Z",
});

describe("LatestPostsView", () => {
  it("بدون مقاله چیزی نشان نمی‌دهد", () => {
    expect(renderToStaticMarkup(<LatestPostsView posts={[]} />)).toBe("");
  });
  it("مقاله‌ها و لینک «مشاهده‌ی همه» را نشان می‌دهد", () => {
    const html = renderToStaticMarkup(<LatestPostsView posts={[post("1"), post("2")]} />);
    expect(html).toContain("تازه‌ترین مقاله‌ها");
    expect(html).toContain("/blog/post-1");
    expect(html).toContain('href="/blog"');
    expect(html).toContain("مشاهده‌ی همه");
  });
});
