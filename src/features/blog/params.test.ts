import { describe, expect, it } from "vitest";
import { safeDecode } from "./date";
import { blogHref, parseBlogFilters } from "./params";

describe("parseBlogFilters", () => {
  it("جست‌وجو و برچسب را پاک‌سازی و محدود می‌کند", () => {
    expect(parseBlogFilters({ q: "  کفش   ورزشی ", tag: " راهنما " })).toEqual({
      q: "کفش ورزشی",
      tag: "راهنما",
    });
    expect(parseBlogFilters({ q: "a".repeat(150), tag: "b".repeat(50) })).toEqual({
      q: "a".repeat(100),
      tag: "b".repeat(30),
    });
    expect(parseBlogFilters({ q: ["x", "y"] })).toEqual({ q: "x", tag: undefined });
    expect(parseBlogFilters({ q: "   " })).toEqual({ q: undefined, tag: undefined });
  });
  it("آدرس را با فیلترها می‌سازد", () => {
    expect(blogHref({})).toBe("/blog");
    expect(blogHref({ tag: "news" })).toBe("/blog?tag=news");
    expect(blogHref({ q: "کفش", tag: "a" })).toBe(`/blog?q=${encodeURIComponent("کفش")}&tag=a`);
  });
  it("safeDecode خطا نمی‌دهد", () => {
    expect(safeDecode(encodeURIComponent("کفش-ورزشی"))).toBe("کفش-ورزشی");
    expect(safeDecode("%E0%A4%A")).toBe("%E0%A4%A");
  });
});
