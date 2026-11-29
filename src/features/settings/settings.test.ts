import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { fetchSiteSettings } from "./api";
import { toSiteSettings } from "./mappers";

vi.mock("@/lib/api", () => ({ api: { get: vi.fn() } }));

beforeEach(() => vi.mocked(api.get).mockReset());

describe("تنظیمات عمومی", () => {
  it("آدرس و متن جایگزین را می‌خواند", () => {
    expect(
      toSiteSettings({ hero: { imageUrl: "https://cdn.test/h.webp", altText: " حراج " } }).hero,
    ).toEqual({ imageUrl: "https://cdn.test/h.webp", altText: "حراج" });
  });

  it("مقدار خالی یا آدرس غیر http(s) نادیده گرفته می‌شود", () => {
    expect(toSiteSettings({ hero: { imageUrl: null, altText: null } }).hero).toEqual({
      imageUrl: null,
      altText: null,
    });
    expect(
      toSiteSettings({ hero: { imageUrl: "javascript:alert(1)", altText: "  " } }).hero,
    ).toEqual({ imageUrl: null, altText: null });
  });

  it("از GET /settings می‌خواند", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: { hero: { imageUrl: "https://cdn.test/h.webp", altText: null } },
    } as never);
    const s = await fetchSiteSettings();
    expect(vi.mocked(api.get).mock.calls[0][0]).toBe("/settings");
    expect(s.hero.imageUrl).toBe("https://cdn.test/h.webp");
  });
});
