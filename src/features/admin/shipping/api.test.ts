import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api/errors";
import {
  createShippingMethod,
  deleteShippingMethod,
  fetchShippingMethods,
  updateShippingMethod,
} from "./api";
import { shippingAdminCopy as t } from "./copy";
import { shippingAdminError } from "./errors";

vi.mock("@/lib/api", () => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const ok = (data: unknown) => ({ message: "", code: "", timestamp: "", path: "", data });
const dto = (over = {}) => ({
  id: "1",
  code: "post",
  name: "پست",
  carrier: "iran_post",
  service: "post_pishtaz",
  ...over,
});

beforeEach(() => Object.values(api).forEach((fn) => vi.mocked(fn).mockReset()));

describe("shipping methods admin api", () => {
  it("فهرست به‌ترتیب position و با پیش‌فرض‌ها", async () => {
    vi.mocked(api.get).mockResolvedValue(
      ok([
        dto({ id: "b", position: 2 }),
        dto({ id: "a", position: 1, isActive: false, fallbackFee: 10 }),
      ]) as never,
    );
    const items = await fetchShippingMethods();
    expect(items.map((i) => i.id)).toEqual(["a", "b"]);
    expect(items[0]).toMatchObject({ isActive: false, fallbackFee: 10, description: null });
    expect(items[1]).toMatchObject({ isActive: true, handlingFee: 0, freeThreshold: null });
  });
  it("ساخت: POST با CSRF", async () => {
    vi.mocked(api.post).mockResolvedValue(ok(dto()) as never);
    await createShippingMethod({
      code: "post",
      name: "پست",
      description: null,
      carrier: "iran_post",
      service: "s",
      isActive: true,
      position: 0,
      fallbackFee: null,
      freeThreshold: null,
      handlingFee: 0,
    });
    expect(vi.mocked(api.post).mock.calls[0][0]).toBe("/admin/shipping-methods");
    expect(vi.mocked(api.post).mock.calls[0][1]).toMatchObject({
      csrf: true,
      body: { code: "post" },
    });
  });
  it("ویرایش: PATCH روی id با CSRF", async () => {
    vi.mocked(api.patch).mockResolvedValue(ok(dto({ isActive: false })) as never);
    const m = await updateShippingMethod("a/b", { isActive: false });
    expect(vi.mocked(api.patch)).toHaveBeenCalledWith("/admin/shipping-methods/a%2Fb", {
      csrf: true,
      body: { isActive: false },
    });
    expect(m.isActive).toBe(false);
  });
  it("حذف: DELETE با CSRF", async () => {
    vi.mocked(api.delete).mockResolvedValue(ok(null) as never);
    await deleteShippingMethod("1");
    expect(vi.mocked(api.delete)).toHaveBeenCalledWith("/admin/shipping-methods/1", { csrf: true });
  });
});

describe("shippingAdminError", () => {
  const err = (code: string, message = "سرور") =>
    new ApiRequestError({ status: 409, code, message });
  it("کد شناخته‌شده پیام ثابت می‌گیرد", () => {
    expect(shippingAdminError(err("SHIPPING_METHOD_CODE_ALREADY_EXISTS"), "x")).toBe(
      t.server.SHIPPING_METHOD_CODE_ALREADY_EXISTS,
    );
  });
  it("ناشناخته: پیام سرور یا متن پیش‌فرض", () => {
    expect(shippingAdminError(err("OTHER", "پیام"), "x")).toBe("پیام");
    expect(shippingAdminError(new Error("x"), "پیش‌فرض")).toBe("پیش‌فرض");
  });
});
