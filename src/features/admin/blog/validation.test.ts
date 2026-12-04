import { describe, expect, it } from "vitest";
import { formatTehran, fromTehranInput, toTehranInput } from "./time";
import { EMPTY_POST_INPUT } from "./types";
import { splitList, validatePost } from "./validation";

describe("splitList", () => {
  it("با ویرگول فارسی و لاتین جدا می‌کند و تکراری را حذف می‌کند", () => {
    expect(splitList("راهنما، اخبار, راهنما ,  ")).toEqual(["راهنما", "اخبار"]);
    expect(splitList("")).toEqual([]);
  });
});

describe("validatePost", () => {
  const ok = { ...EMPTY_POST_INPUT, title: "  عنوان   نمونه " };
  it("حداقل ورودی معتبر است", () => {
    expect(validatePost(ok, "", "")).toEqual({
      ok: true,
      publishAt: null,
      value: {
        title: "عنوان نمونه",
        slug: "",
        tags: [],
        keywords: [],
        metaTitle: "",
        metaDescription: "",
      },
    });
  });
  it("عنوان الزامی و حدها رعایت می‌شود", () => {
    const r = validatePost(
      { ...EMPTY_POST_INPUT, metaTitle: "a".repeat(71), metaDescription: "b".repeat(301) },
      "",
      "",
    );
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.errors).toEqual({
        title: "required",
        metaTitle: "tooLong",
        metaDescription: "tooLong",
      });
  });
  it("نشانی: حروف یونیکد و خط تیره‌ی تکی", () => {
    expect(validatePost({ ...ok, slug: "راهنمای-سایز-۱" }, "", "").ok).toBe(true);
    expect(validatePost({ ...ok, slug: "a--b" }, "", "").ok).toBe(false);
    expect(validatePost({ ...ok, slug: "-a" }, "", "").ok).toBe(false);
    expect(validatePost({ ...ok, slug: "a b" }, "", "").ok).toBe(false);
  });
  it("برچسب و کلمه‌ی کلیدی محدودند", () => {
    const many = Array.from({ length: 11 }, (_, i) => `t${i}`).join(",");
    const r = validatePost({ ...ok, tags: many, keywords: "k".repeat(41) }, "", "");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toEqual({ tags: "tags", keywords: "keywords" });
  });
  it("زمان انتشار با آفست تهران و متن بلند رد می‌شود", () => {
    expect(validatePost(ok, "", "2026-12-10T09:00")).toMatchObject({
      ok: true,
      publishAt: "2026-12-10T09:00:00+03:30",
    });
    expect(validatePost(ok, "", "bad").ok).toBe(false);
    expect(validatePost(ok, "x".repeat(200_001), "").ok).toBe(false);
  });
});

describe("زمان تهران", () => {
  it("رفت‌وبرگشت درست است", () => {
    expect(fromTehranInput("2026-12-03T09:00")).toBe("2026-12-03T09:00:00+03:30");
    expect(toTehranInput("2026-12-03T05:30:00.000Z")).toBe("2026-12-03T09:00");
    expect(toTehranInput(null)).toBe("");
    expect(formatTehran("bad")).toBe("");
  });
});
