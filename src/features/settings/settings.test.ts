import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { fetchSiteSettings } from "./api";
import { isSafeHref } from "./href";
import { toSiteSettings } from "./mappers";

vi.mock("@/lib/api", () => ({ api: { get: vi.fn() } }));

beforeEach(() => vi.mocked(api.get).mockReset());

const dto = (over = {}) => ({
  id: "a",
  imageUrl: "https://cdn.test/1.webp",
  altText: " حراج ",
  title: " عنوان ",
  subtitle: null,
  ctaLabel: "خرید",
  ctaHref: "/products",
  ...over,
});

describe("isSafeHref", () => {
  it("مسیر داخلی و http(s) مجاز است", () => {
    expect(isSafeHref("/products?tag=a")).toBe(true);
    expect(isSafeHref("https://example.com/x")).toBe(true);
    expect(isSafeHref("http://example.com")).toBe(true);
  });
  it("بقیه رد می‌شود", () => {
    for (const bad of ["javascript:alert(1)", "//evil.com", "products", "", "/a b", "ftp://x.com"])
      expect(isSafeHref(bad)).toBe(false);
  });
});

describe("تنظیمات عمومی", () => {
  it("اسلاید را تمیز می‌کند", () => {
    expect(toSiteSettings({ hero: { slides: [dto()] } }).hero.slides).toEqual([
      {
        id: "a",
        imageUrl: "https://cdn.test/1.webp",
        altText: "حراج",
        title: "عنوان",
        subtitle: null,
        ctaLabel: "خرید",
        ctaHref: "/products",
      },
    ]);
  });
  it("اسلاید بی‌تصویر، آدرس غیر http یا بی‌عنوان حذف می‌شود", () => {
    const slides = [
      dto({ id: "1", imageUrl: null }),
      dto({ id: "2", imageUrl: "javascript:alert(1)" }),
      dto({ id: "3", title: "  " }),
      dto({ id: "4" }),
    ];
    expect(toSiteSettings({ hero: { slides } }).hero.slides.map((s) => s.id)).toEqual(["4"]);
  });
  it("دکمه‌ی ناقص یا ناامن حذف می‌شود، اسلاید می‌ماند", () => {
    const out = toSiteSettings({
      hero: {
        slides: [
          dto({ id: "1", ctaHref: null }),
          dto({ id: "2", ctaHref: "javascript:alert(1)" }),
          dto({ id: "3", ctaLabel: null }),
        ],
      },
    }).hero.slides;
    expect(out).toHaveLength(3);
    for (const s of out) expect([s.ctaLabel, s.ctaHref]).toEqual([null, null]);
  });
  it("بدون اسلاید لیست خالی است", () => {
    expect(toSiteSettings({ hero: { slides: [] } }).hero.slides).toEqual([]);
    expect(toSiteSettings({} as never).hero.slides).toEqual([]);
  });
  it("از GET /settings می‌خواند", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { hero: { slides: [dto()] } } } as never);
    const s = await fetchSiteSettings();
    expect(vi.mocked(api.get).mock.calls[0][0]).toBe("/settings");
    expect(s.hero.slides).toHaveLength(1);
  });
});
