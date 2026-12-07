import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { createProduct, fetchAdminProduct, updateProduct } from "./detail-api";
import type { ProductPayload } from "./form";

vi.mock("@/lib/api", () => ({ api: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const dto = {
  id: "p 1",
  type: "shoe",
  name: "ک",
  slug: "a",
  description: "",
  status: "draft",
  categoryId: null,
  brandId: null,
  details: { gender: "men", upperMaterial: null },
  publishedAt: null,
  variants: [],
};
const payload: ProductPayload = {
  name: "ک",
  slug: "b",
  description: "",
  categoryId: null,
  brandId: null,
  gender: "men",
  upperMaterial: "چرم",
  soleMaterial: null,
  usage: null,
  countryOfOrigin: null,
  closureType: null,
  weightGrams: 650,
};

beforeEach(() => Object.values(api).forEach((fn) => vi.mocked(fn).mockReset()));

describe("detail api", () => {
  it("fetch با آدرس امن", async () => {
    vi.mocked(api.get).mockResolvedValue(ok(dto) as never);
    expect((await fetchAdminProduct("p 1")).id).toBe("p 1");
    expect(vi.mocked(api.get).mock.calls[0][0]).toBe("/admin/products/p%201");
  });
  it("ساخت: type=shoe همراه فیلدها", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(dto) as never);
    await createProduct(payload);
    expect(vi.mocked(api.post).mock.calls[0]).toEqual([
      "/admin/products",
      { body: { type: "shoe", ...payload } },
    ]);
  });
  it("ویرایش: مشخصات کفش زیر shoe (null یعنی پاک‌کردن) و slug فقط در صورت تغییر", async () => {
    vi.mocked(api.patch).mockResolvedValue(ok(dto) as never);
    await updateProduct("p1", payload, { slug: "a", slugLocked: false });
    const body1 = (
      vi.mocked(api.patch).mock.calls[0][1] as unknown as { body: Record<string, unknown> }
    ).body;
    expect(body1).toMatchObject({
      name: "ک",
      slug: "b",
      shoe: {
        gender: "men",
        upperMaterial: "چرم",
        soleMaterial: null,
        usage: null,
        countryOfOrigin: null,
        closureType: null,
        weightGrams: 650,
      },
    });
    expect(body1).not.toHaveProperty("upperMaterial");
    expect(body1).not.toHaveProperty("gender");

    await updateProduct("p1", payload, { slug: "b", slugLocked: false });
    expect(vi.mocked(api.patch).mock.calls[1][1]).not.toHaveProperty("body.slug");

    await updateProduct("p1", payload, { slug: "a", slugLocked: true });
    expect(vi.mocked(api.patch).mock.calls[2][1]).not.toHaveProperty("body.slug");
  });
});
