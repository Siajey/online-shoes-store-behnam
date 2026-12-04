import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { BlogPost, BlogPostSummary } from "../types";
import { BlogListView } from "./blog-list-view";
import { BlogPostView } from "./blog-post-view";

const summary = (id: string, title: string): BlogPostSummary => ({
  id,
  title,
  slug: `slug-${id}`,
  excerpt: "خلاصه",
  readingMinutes: 4,
  coverImageUrl: null,
  tags: ["راهنما"],
  publishedAt: "2026-12-01T10:00:00.000Z",
});

describe("BlogListView", () => {
  it("مقاله‌ها و برچسب‌ها را نشان می‌دهد", () => {
    const html = renderToStaticMarkup(
      <BlogListView
        filters={{}}
        tags={[{ tag: "راهنما", count: 8 }]}
        posts={[summary("1", "انتخاب کفش")]}
        nextCursor="abc"
        failed={false}
      />,
    );
    expect(html).toContain("انتخاب کفش");
    expect(html).toContain("/blog/slug-1");
    expect(html).toContain("/blog?tag=");
    expect(html).toContain("۴ دقیقه مطالعه");
    expect(html).toContain("بارگذاری بیشتر");
  });
  it("حالت خالی و خطا", () => {
    const empty = renderToStaticMarkup(
      <BlogListView filters={{ q: "x" }} tags={[]} posts={[]} nextCursor={null} failed={false} />,
    );
    expect(empty).toContain("مقاله‌ای پیدا نشد");
    expect(empty).toContain("پاک کردن فیلترها");
    const failed = renderToStaticMarkup(
      <BlogListView filters={{}} tags={[]} posts={[]} nextCursor={null} failed />,
    );
    expect(failed).toContain("دریافت مقاله‌ها انجام نشد");
  });
  it("کلاس فیزیکی چپ/راست ندارد", () => {
    const html = renderToStaticMarkup(
      <BlogListView
        filters={{}}
        tags={[{ tag: "a", count: 1 }]}
        posts={[summary("1", "t")]}
        nextCursor={null}
        failed={false}
      />,
    );
    expect(html).not.toMatch(/class="[^"]*\b(ml|mr|pl|pr|left|right)-/);
  });
});

describe("BlogPostView", () => {
  const post: BlogPost = {
    ...summary("1", "عنوان مقاله"),
    contentHtml: "<h2>تیتر</h2><p>متن</p>",
    updatedAt: "2026-12-02T10:00:00.000Z",
    seo: { title: null, description: null, keywords: [], image: null },
  };
  it("متن را با dir=auto نشان می‌دهد", () => {
    const html = renderToStaticMarkup(<BlogPostView post={post} />);
    expect(html).toContain("<h1");
    expect(html).toContain("عنوان مقاله");
    expect(html).toMatch(/dir="auto"[^>]*class="blog-content"|class="blog-content"[^>]*dir="auto"/);
    expect(html).toContain("<h2>تیتر</h2>");
    expect(html).toContain("به‌روزرسانی");
  });
});
