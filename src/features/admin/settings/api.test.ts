import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api/errors";
import {
  MissingUploadFieldsError,
  StorageUploadError,
} from "@/features/admin/products/gallery/gallery-api";
import { getAdminHero, removeHeroImage, updateHero, uploadHeroImage } from "./api";
import { heroErrorMessage } from "./errors";
import { adminSettingsCopy as t } from "./copy";

vi.mock("@/lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const hero = { imageKey: "settings/a.webp", imageUrl: "https://cdn.test/a.webp", altText: "حراج" };

beforeEach(() => Object.values(api).forEach((fn) => vi.mocked(fn).mockReset()));
afterEach(() => vi.unstubAllGlobals());

describe("settings admin api", () => {
  it("خواندن: GET /admin/settings", async () => {
    vi.mocked(api.get).mockResolvedValue(ok({ hero }) as never);
    expect(await getAdminHero()).toEqual(hero);
    expect(vi.mocked(api.get).mock.calls[0][0]).toBe("/admin/settings");
  });

  it("ذخیره: PUT با CSRF و فقط فیلدهای داده‌شده", async () => {
    vi.mocked(api.put).mockResolvedValue(ok({ hero }) as never);
    await updateHero({ altText: null });
    expect(vi.mocked(api.put)).toHaveBeenCalledWith("/admin/settings/hero", {
      csrf: true,
      body: { altText: null },
    });
  });

  it("حذف: DELETE /admin/settings/hero/image با CSRF", async () => {
    vi.mocked(api.delete).mockResolvedValue(
      ok({ hero: { imageKey: null, imageUrl: null, altText: null } }) as never,
    );
    const next = await removeHeroImage();
    expect(vi.mocked(api.delete)).toHaveBeenCalledWith("/admin/settings/hero/image", {
      csrf: true,
    });
    expect(next.imageUrl).toBeNull();
  });

  it("آپلود: آدرس و هدر سرور، PUT مستقیم، برگرداندن key و بدون ذخیره‌ی hero", async () => {
    vi.mocked(api.post).mockResolvedValue(
      ok({
        key: "settings/2026/11/x.webp",
        method: "PUT",
        url: "https://storage.test/upload?sig=1",
        headers: { "Content-Type": "image/webp", "Cache-Control": "max-age=1" },
        expiresInSeconds: 900,
        publicUrl: "https://cdn.test/x.webp",
      }) as never,
    );
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    const file = new File([new Uint8Array(10)], "h.webp", { type: "image/webp" });

    const key = await uploadHeroImage(file);

    expect(key).toBe("settings/2026/11/x.webp");
    expect(vi.mocked(api.post)).toHaveBeenCalledWith("/admin/settings/images/upload-url", {
      csrf: true,
      body: { contentType: "image/webp", sizeBytes: 10 },
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://storage.test/upload?sig=1");
    expect(init.method).toBe("PUT");
    expect(init.headers).toEqual({ "Content-Type": "image/webp", "Cache-Control": "max-age=1" });
    expect(init.body).toBe(file);
    expect(vi.mocked(api.put)).not.toHaveBeenCalled();
  });

  it("اگر استوریج رد کند خطا می‌دهد و hero ذخیره نمی‌شود", async () => {
    vi.mocked(api.post).mockResolvedValue(
      ok({
        key: "settings/x.webp",
        method: "PUT",
        url: "https://storage.test/u",
        headers: {},
        expiresInSeconds: 900,
        publicUrl: "https://cdn.test/x.webp",
      }) as never,
    );
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(
      uploadHeroImage(new File([new Uint8Array(3)], "h.png", { type: "image/png" })),
    ).rejects.toBeInstanceOf(StorageUploadError);
    expect(vi.mocked(api.put)).not.toHaveBeenCalled();
  });
});

describe("آپلود با presigned POST", () => {
  it("اگر سرور uploadUrl و fields بدهد، فرم چندبخشی با فایل آخر فرستاده می‌شود", async () => {
    vi.mocked(api.post).mockResolvedValue(
      ok({
        key: "settings/p.webp",
        method: "POST",
        uploadUrl: "https://storage.test/bucket",
        fields: { key: "settings/p.webp", policy: "abc" },
        expiresInSeconds: 900,
        publicUrl: "https://cdn.test/p.webp",
      }) as never,
    );
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);
    const file = new File([new Uint8Array(4)], "p.webp", { type: "image/webp" });

    expect(await uploadHeroImage(file)).toBe("settings/p.webp");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://storage.test/bucket");
    expect(init.method).toBe("POST");
    const keys = [...(init.body as FormData).keys()];
    expect(keys[keys.length - 1]).toBe("file");
    expect(keys).toContain("policy");
  });
});

describe("heroErrorMessage", () => {
  const err = (code: string, message = "سرور") =>
    new ApiRequestError({ status: 400, code, message });
  it("کدهای فایل پیام فارسی ثابت می‌گیرند", () => {
    expect(heroErrorMessage(err("FILE_NOT_FOUND"))).toBe(t.errors.fileNotFound);
    expect(heroErrorMessage(err("FILE_TOO_LARGE"))).toBe(t.errors.fileTooLarge);
    expect(heroErrorMessage(err("FILE_TYPE_NOT_ALLOWED"))).toBe(t.errors.fileTypeNotAllowed);
  });
  it("هدف آپلود ناقص پیام جدا دارد", () => {
    expect(heroErrorMessage(new MissingUploadFieldsError())).toBe(t.errors.badTarget);
  });
  it("خطای استوریج پیام آپلود می‌دهد و خطای ناشناخته پیام سرور یا عمومی", () => {
    expect(heroErrorMessage(new StorageUploadError(0))).toBe(t.errors.uploadFailed);
    expect(heroErrorMessage(err("X", "پیام سرور"))).toBe("پیام سرور");
    expect(heroErrorMessage(new Error("x"))).toBe(t.errors.saveFailed);
  });
});
