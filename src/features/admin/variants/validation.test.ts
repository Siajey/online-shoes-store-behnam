import { describe, expect, it } from "vitest";
import { EMPTY_INPUT, canDelete } from "./types";
import { changedFields, validateVariant } from "./validation";

const ok = { ...EMPTY_INPUT, sku: " A-1 ", title: "کفش  ۴۲", price: "۴٬۵۰۰٬۰۰۰", stock: "12" };

describe("validateVariant", () => {
  it("مقدارهای معتبر را پاک‌سازی و به عدد تبدیل می‌کند", () => {
    const r = validateVariant({
      ...ok,
      attributes: [
        { name: " size ", value: "42" },
        { name: "", value: "" },
      ],
    });
    expect(r).toEqual({
      ok: true,
      value: {
        sku: "A-1",
        title: "کفش ۴۲",
        price: 4500000,
        stock: 12,
        isActive: true,
        attributes: [{ name: "size", value: "42" }],
      },
    });
  });

  it("فیلدهای خالی، اعشار و ویژگی ناقص را رد می‌کند", () => {
    const r = validateVariant({
      ...ok,
      sku: "",
      price: "1.5",
      stock: "",
      attributes: [{ name: "size", value: "" }],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors).toEqual({
        sku: "required",
        price: "integer",
        stock: "required",
        attributes: "attributes",
      });
    }
  });

  it("حذف فقط برای تنوع دستیِ بدون محصول", () => {
    expect(canDelete({ isManual: true, productId: null })).toBe(true);
    expect(canDelete({ isManual: true, productId: "p" })).toBe(false);
    expect(canDelete({ isManual: false, productId: null })).toBe(false);
  });
});

describe("changedFields", () => {
  const current = {
    sku: "A-1",
    title: "کفش",
    price: 1000,
    stock: 5,
    isActive: true,
    attributes: [{ name: "size", value: "42" }],
  };
  const same = { ...current, attributes: [{ name: "size", value: "42" }] };

  it("بدون تغییر، شیء خالی می‌دهد (اتصال به‌تنهایی override نمی‌سازد)", () => {
    expect(changedFields(current, same)).toEqual({});
  });
  it("فقط فیلدهای تغییرکرده را برمی‌گرداند", () => {
    expect(changedFields(current, { ...same, price: 2000, isActive: false })).toEqual({
      price: 2000,
      isActive: false,
    });
  });
  it("تغییر ویژگی‌ها را می‌بیند", () => {
    expect(
      changedFields(current, { ...same, attributes: [{ name: "size", value: "43" }] }),
    ).toEqual({ attributes: [{ name: "size", value: "43" }] });
  });
});
