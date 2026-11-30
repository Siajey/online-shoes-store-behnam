import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api/errors";
import {
  MissingUploadFieldsError,
  StorageUploadError,
} from "@/features/admin/products/gallery/gallery-api";
import { taxonomyCopy as t } from "./copy";
import {
  checkImage,
  resolveImageKey,
  taxonomyErrorMessage,
  uploadTaxonomyImage,
} from "./image-upload";

vi.mock("@/lib/api", () => ({ api: { post: vi.fn() } }));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const target = (key: string) => ({
  key,
  method: "POST",
  uploadUrl: "https://storage.test/bucket",
  fields: { key, policy: "p" },
  headers: { "Content-Type": "image/png" },
  expiresInSeconds: 300,
  publicUrl: `https://cdn.test/${key}`,
});
const file = (type = "image/png", size = 10) => new File([new Uint8Array(size)], "x", { type });

beforeEach(() => vi.mocked(api.post).mockReset());
afterEach(() => vi.unstubAllGlobals());

describe("checkImage", () => {
  it("سیاست هر نوع تصویر", () => {
    expect(checkImage("category", { type: "image/jpeg", size: 5 * 1024 * 1024 })).toBeNull();
    expect(checkImage("category", { type: "image/jpeg", size: 5 * 1024 * 1024 + 1 })).toBe("size");
    expect(checkImage("brand_logo", { type: "image/jpeg", size: 100 })).toBe("type");
    expect(checkImage("brand_logo", { type: "image/webp", size: 1024 * 1024 })).toBeNull();
    expect(checkImage("brand_logo", { type: "image/png", size: 1024 * 1024 + 1 })).toBe("size");
    expect(checkImage("brand_cover", { type: "image/png", size: 0 })).toBe("empty");
  });
});

describe("uploadTaxonomyImage", () => {
  it("دسته: بدنه بدون kind، POST فرم چندبخشی با فایل آخر، برگرداندن key", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(target("categories/a.png")) as never);
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);
    const f = file("image/png", 7);
    expect(await uploadTaxonomyImage("category", f)).toBe("categories/a.png");
    expect(vi.mocked(api.post)).toHaveBeenCalledWith("/admin/categories/images/upload-url", {
      csrf: true,
      body: { contentType: "image/png", sizeBytes: 7 },
    });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://storage.test/bucket");
    const keys = [...(init.body as FormData).keys()];
    expect(keys[keys.length - 1]).toBe("file");
  });
  it("برند: kind لوگو یا کاور فرستاده می‌شود", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(target("brands/logos/a.png")) as never);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 204 }));
    await uploadTaxonomyImage("brand_logo", file());
    await uploadTaxonomyImage("brand_cover", file());
    expect(vi.mocked(api.post).mock.calls[0][0]).toBe("/admin/brands/images/upload-url");
    expect(vi.mocked(api.post).mock.calls[0][1]).toMatchObject({ body: { kind: "logo" } });
    expect(vi.mocked(api.post).mock.calls[1][1]).toMatchObject({ body: { kind: "cover" } });
  });
  it("رد شدن توسط استوریج خطا می‌دهد", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(target("categories/a.png")) as never);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(uploadTaxonomyImage("category", file())).rejects.toBeInstanceOf(
      StorageUploadError,
    );
  });
});

describe("resolveImageKey", () => {
  it("بدون تغییر: undefined و بدون شبکه", async () => {
    expect(await resolveImageKey("category", { file: null, removed: false })).toBeUndefined();
    expect(vi.mocked(api.post)).not.toHaveBeenCalled();
  });
  it("حذف: null و بدون شبکه", async () => {
    expect(await resolveImageKey("category", { file: null, removed: true })).toBeNull();
    expect(vi.mocked(api.post)).not.toHaveBeenCalled();
  });
  it("فایل جدید: آپلود و key", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(target("categories/n.png")) as never);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 204 }));
    expect(await resolveImageKey("category", { file: file(), removed: false })).toBe(
      "categories/n.png",
    );
  });
});

describe("taxonomyErrorMessage", () => {
  const err = (code: string, message = "سرور") =>
    new ApiRequestError({ status: 400, code, message });
  it("خطاهای آپلود و کدهای فایل", () => {
    expect(taxonomyErrorMessage(new StorageUploadError(0), "x")).toBe(t.images.uploadFailed);
    expect(taxonomyErrorMessage(new MissingUploadFieldsError(), "x")).toBe(t.images.uploadNoFields);
    expect(taxonomyErrorMessage(err("FILE_TOO_LARGE"), "x")).toBe(t.images.fileTooLarge);
    expect(taxonomyErrorMessage(err("OTHER", "پیام"), "x")).toBe("پیام");
    expect(taxonomyErrorMessage(new Error("x"), "پیش‌فرض")).toBe("پیش‌فرض");
  });
});
