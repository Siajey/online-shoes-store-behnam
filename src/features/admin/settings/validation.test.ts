import { describe, expect, it } from "vitest";
import { buildHeroUpdate, isAltTooLong, validateHeroFile } from "./validation";

describe("validateHeroFile", () => {
  it("jpg، png و webp تا ۵ مگابایت مجازند", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validateHeroFile({ type, size: 1 })).toBeNull();
      expect(validateHeroFile({ type, size: 5 * 1024 * 1024 })).toBeNull();
    }
  });
  it("نوع نامجاز، حجم زیاد و فایل خالی رد می‌شود", () => {
    expect(validateHeroFile({ type: "image/gif", size: 100 })).toBe("type");
    expect(validateHeroFile({ type: "IMAGE/WEBP", size: 100 })).toBe("type");
    expect(validateHeroFile({ type: "image/webp", size: 5 * 1024 * 1024 + 1 })).toBe("size");
    expect(validateHeroFile({ type: "image/webp", size: 0 })).toBe("empty");
  });
});

describe("buildHeroUpdate", () => {
  it("فقط فیلد تغییرکرده فرستاده می‌شود", () => {
    expect(
      buildHeroUpdate({ savedAlt: "الف", altInput: "الف", imageKey: "settings/a.webp" }),
    ).toEqual({
      imageKey: "settings/a.webp",
    });
    expect(buildHeroUpdate({ savedAlt: "الف", altInput: "ب" })).toEqual({ altText: "ب" });
  });
  it("متن خالی‌شده null می‌شود تا پاک شود", () => {
    expect(buildHeroUpdate({ savedAlt: "الف", altInput: "   " })).toEqual({ altText: null });
  });
  it("بدون تغییر null برمی‌گرداند (بدنه‌ی خالی نمی‌رود)", () => {
    expect(buildHeroUpdate({ savedAlt: null, altInput: "" })).toBeNull();
    expect(buildHeroUpdate({ savedAlt: " الف ", altInput: "الف" })).toBeNull();
  });
  it("متن بیش از ۲۰۰ نویسه بلند است", () => {
    expect(isAltTooLong("ا".repeat(201))).toBe(true);
    expect(isAltTooLong(`  ${"ا".repeat(200)}  `)).toBe(false);
  });
});
