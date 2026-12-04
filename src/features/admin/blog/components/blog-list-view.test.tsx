import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminPostSummary } from "../types";
import { PostList } from "./blog-list-view";

const post = (over: Partial<AdminPostSummary> = {}): AdminPostSummary => ({
  id: "p1",
  title: "راهنمای سایز",
  slug: "size-guide",
  excerpt: "",
  readingMinutes: 3,
  coverImageUrl: null,
  tags: ["راهنما"],
  status: "draft",
  scheduled: false,
  publishedAt: null,
  updatedAt: "2026-12-02T10:00:00.000Z",
  ...over,
});
const noop = () => {};
const render = (p: AdminPostSummary, confirming: string | null = null) =>
  renderToStaticMarkup(
    <PostList
      items={[p]}
      confirmingId={confirming}
      busyId={null}
      onAskDelete={noop}
      onConfirmDelete={noop}
      onUnpublish={noop}
    />,
  );

describe("PostList (ادمین)", () => {
  it("پیش‌نویس: ویرایش دارد، مشاهده و لغو انتشار ندارد", () => {
    const html = render(post());
    expect(html).toContain("پیش‌نویس");
    expect(html).toContain("/admin/blog/p1");
    expect(html).not.toContain("مشاهده در سایت");
    expect(html).not.toContain("لغو انتشار");
  });
  it("منتشرشده: لینک مشاهده و لغو انتشار", () => {
    const html = render(post({ status: "published", publishedAt: "2026-12-01T10:00:00.000Z" }));
    expect(html).toContain("منتشرشده");
    expect(html).toContain("/blog/size-guide");
    expect(html).toContain("لغو انتشار");
  });
  it("زمان‌بندی‌شده برچسب جدا دارد و حذف دومرحله‌ای است", () => {
    expect(render(post({ status: "published", scheduled: true }))).toContain("زمان‌بندی‌شده");
    expect(render(post(), "p1")).toContain("برای همیشه حذف شود");
    expect(render(post())).not.toContain("برای همیشه حذف شود");
  });
});
