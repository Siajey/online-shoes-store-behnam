import { describe, expect, it } from "vitest";
import { isUuid, validateAgent, validateNote } from "./validation";

describe("validateAgent", () => {
  it("نام را پاک‌سازی می‌کند و provider پیش‌فرض dasht است", () => {
    expect(validateAgent({ name: "  کامپیوتر   مغازه ", provider: "" })).toEqual({
      ok: true,
      value: { name: "کامپیوتر مغازه", provider: "dasht" },
    });
  });
  it("نام خالی یا بیش از ۶۰ نویسه رد می‌شود", () => {
    expect(validateAgent({ name: " ", provider: "dasht" })).toMatchObject({
      ok: false,
      errors: { name: "required" },
    });
    expect(validateAgent({ name: "x".repeat(61), provider: "dasht" })).toMatchObject({
      errors: { name: "tooLong" },
    });
    expect(validateAgent({ name: "x".repeat(60), provider: "dasht" }).ok).toBe(true);
  });
  it("قاعده‌ی provider مثل بک‌اند", () => {
    for (const good of ["dasht", "my_provider", "provider123", "ab"]) {
      expect(validateAgent({ name: "a", provider: good }).ok).toBe(true);
    }
    for (const bad of ["Dasht", "1provider", "a", "my-provider", "x".repeat(31), "_ab"]) {
      expect(validateAgent({ name: "a", provider: bad })).toMatchObject({
        ok: false,
        errors: { provider: "invalid" },
      });
    }
  });
});

describe("validateNote", () => {
  it("اجباری و حداکثر ۳۰۰ نویسه", () => {
    expect(validateNote("  ")).toEqual({ ok: false, error: "required" });
    expect(validateNote("x".repeat(301))).toEqual({ ok: false, error: "tooLong" });
    expect(validateNote(" انجام شد ")).toEqual({ ok: true, value: "انجام شد" });
  });
});

describe("isUuid", () => {
  it("UUID معتبر را می‌پذیرد", () => {
    expect(isUuid("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
    expect(isUuid("123")).toBe(false);
    expect(isUuid("")).toBe(false);
  });
});
