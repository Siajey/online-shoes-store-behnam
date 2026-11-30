import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { getAdminSlides, resetHero, saveHeroSlides, uploadHeroImage } from "./api";

vi.mock("@/lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const dto = (id: string, over = {}) => ({
  id,
  imageKey: `settings/${id}.webp`,
  imageUrl: `https://cdn.test/${id}.webp`,
  altText: null,
  title: "عنوان",
  subtitle: null,
  ctaLabel: null,
  ctaHref: null,
  ...over,
});

beforeEach(() => {
  for (const m of [api.get, api.post, api.put, api.delete]) vi.mocked(m).mockReset();
});
afterEach(() => vi.unstubAllGlobals());

describe("getAdminSlides", () => {
  it("از GET /admin/settings می‌خواند و فیلدهای خالی را null می‌کند", async () => {
    vi.mocked(api.get).mockResolvedValue(
      ok({ hero: { slides: [dto("a", { altText: undefined, subtitle: "زیر" })] } }) as never,
    );
    const out = await getAdminSlides();
    expect(vi.mocked(api.get).mock.calls[0][0]).toBe("/admin/settings");
    expect(out).toEqual([
      {
        id: "a",
        imageKey: "settings/a.webp",
        imageUrl: "https://cdn.test/a.webp",
        altText: null,
        title: "عنوان",
        subtitle: "زیر",
        ctaLabel: null,
        ctaHref: null,
      },
    ]);
  });
  it("اسلاید بدون کلید یا آدرس تصویر کنار گذاشته می‌شود و hero خالی لیست خالی است", async () => {
    vi.mocked(api.get).mockResolvedValue(
      ok({ hero: { slides: [dto("a", { imageKey: null }), dto("b")] } }) as never,
    );
    expect((await getAdminSlides()).map((s) => s.id)).toEqual(["b"]);
    vi.mocked(api.get).mockResolvedValue(ok({ hero: { slides: [] } }) as never);
    expect(await getAdminSlides()).toEqual([]);
  });
});

describe("saveHeroSlides", () => {
  it("کل لیست را با PUT می‌فرستد", async () => {
    const slides = [1, 2, 3].map((n) => ({
      imageKey: `k${n}`,
      altText: null,
      title: `t${n}`,
      subtitle: null,
      ctaLabel: null,
      ctaHref: null,
    }));
    vi.mocked(api.put).mockResolvedValue(ok({ hero: { slides: [dto("a")] } }) as never);
    const out = await saveHeroSlides(slides);
    expect(vi.mocked(api.put)).toHaveBeenCalledWith("/admin/settings/hero", {
      csrf: true,
      body: { slides },
    });
    expect(out).toHaveLength(1);
  });
});

describe("resetHero", () => {
  it("DELETE /admin/settings/hero با CSRF و لیست خالی", async () => {
    vi.mocked(api.delete).mockResolvedValue(ok({ hero: { slides: [] } }) as never);
    expect(await resetHero()).toEqual([]);
    expect(vi.mocked(api.delete)).toHaveBeenCalledWith("/admin/settings/hero", { csrf: true });
  });
});

describe("uploadHeroImage", () => {
  const file = () => new File([new Uint8Array(4)], "a.png", { type: "image/png" });
  it("POST چندبخشی با فایل آخر و برگرداندن key", async () => {
    vi.mocked(api.post).mockResolvedValue(
      ok({
        key: "settings/n.png",
        method: "POST",
        uploadUrl: "https://storage.test/b",
        fields: { key: "settings/n.png", policy: "p" },
        expiresInSeconds: 300,
        publicUrl: "https://cdn.test/n.png",
      }) as never,
    );
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);
    expect(await uploadHeroImage(file())).toBe("settings/n.png");
    expect(vi.mocked(api.post).mock.calls[0][0]).toBe("/admin/settings/images/upload-url");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://storage.test/b");
    const keys = [...(init.body as FormData).keys()];
    expect(keys[keys.length - 1]).toBe("file");
  });
  it("شکل قدیمی PUT (url + headers) هم کار می‌کند", async () => {
    vi.mocked(api.post).mockResolvedValue(
      ok({
        key: "settings/n.png",
        method: "PUT",
        url: "https://storage.test/put",
        headers: { "Content-Type": "image/png" },
        expiresInSeconds: 300,
        publicUrl: "https://cdn.test/n.png",
      }) as never,
    );
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    await uploadHeroImage(file());
    expect((fetchMock.mock.calls[0] as [string, RequestInit])[1].method).toBe("PUT");
  });
});
