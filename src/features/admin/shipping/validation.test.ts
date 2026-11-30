import { describe, expect, it } from "vitest";
import { EMPTY_FORM, toForm } from "./mappers";
import { validateMethod } from "./validation";

const form = (over = {}) => ({
  ...EMPTY_FORM,
  code: "post",
  name: "پست",
  service: "post_pishtaz",
  ...over,
});

describe("validateMethod", () => {
  it("ساخت: کد می‌رود و فیلدهای خالی null می‌شوند", () => {
    const r = validateMethod(form(), "create");
    expect(r).toEqual({
      ok: true,
      value: {
        code: "post",
        name: "پست",
        description: null,
        carrier: "rate_table",
        service: "post_pishtaz",
        isActive: true,
        position: 0,
        fallbackFee: null,
        freeThreshold: null,
        handlingFee: 0,
      },
    });
  });
  it("ویرایش: code در بدنه نیست", () => {
    const r = validateMethod(form({ code: "" }), "edit");
    expect(r.ok && "code" in r.value).toBe(false);
  });
  it("ارقام فارسی و جداکننده‌ی هزار پذیرفته می‌شود", () => {
    const r = validateMethod(
      form({ fallbackFee: "۱۱۵٬۰۰۰", freeThreshold: "3,000,000", position: "۲" }),
      "create",
    );
    expect(r.ok && r.value).toMatchObject({
      fallbackFee: 115000,
      freeThreshold: 3000000,
      position: 2,
    });
  });
  it("کد نامعتبر و خالی", () => {
    expect(validateMethod(form({ code: "Post" }), "create")).toMatchObject({
      errors: { code: "code" },
    });
    expect(validateMethod(form({ code: "1a" }), "create")).toMatchObject({
      errors: { code: "code" },
    });
    expect(validateMethod(form({ code: "" }), "create")).toMatchObject({
      errors: { code: "required" },
    });
  });
  it("نام، سرویس، عدد و سقف رایگان", () => {
    const r = validateMethod(
      form({
        name: " ",
        service: "",
        position: "-1",
        handlingFee: "1.5",
        fallbackFee: "x",
        freeThreshold: "0",
      }),
      "create",
    );
    expect(r).toMatchObject({
      ok: false,
      errors: {
        name: "required",
        service: "required",
        position: "integer",
        handlingFee: "integer",
        fallbackFee: "integer",
        freeThreshold: "min1",
      },
    });
  });
  it("طول نام و توضیح", () => {
    const r = validateMethod(
      form({ name: "ا".repeat(61), description: "ا".repeat(201) }),
      "create",
    );
    expect(r).toMatchObject({ errors: { name: "tooLong", description: "tooLong" } });
  });
  it("toForm مقدارهای null را خالی می‌کند", () => {
    expect(
      toForm({
        id: "1",
        code: "post",
        name: "پست",
        description: null,
        carrier: "iran_post",
        service: "s",
        isActive: false,
        position: 3,
        fallbackFee: null,
        freeThreshold: 5,
        handlingFee: 0,
      }),
    ).toMatchObject({
      description: "",
      fallbackFee: "",
      freeThreshold: "5",
      position: "3",
      isActive: false,
    });
  });
});
