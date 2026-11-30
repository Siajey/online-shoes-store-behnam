import { describe, expect, it } from "vitest";
import type { HeroSlideAdmin, SlideDraft } from "./types";
import {
  buildPayload,
  draftsChanged,
  emptyDraft,
  moveItem,
  toDraft,
  validateHeroFile,
  validateSlide,
  validateSlides,
} from "./validation";

const MB = 1024 * 1024;
const draft = (over: Partial<SlideDraft> = {}): SlideDraft => ({
  ...emptyDraft("u"),
  imageKey: "settings/a.webp",
  title: "عنوان",
  ...over,
});
const saved = (id: string): HeroSlideAdmin => ({
  id,
  imageKey: `k/${id}`,
  imageUrl: `https://cdn.test/${id}`,
  altText: null,
  title: "T",
  subtitle: null,
  ctaLabel: null,
  ctaHref: null,
});

describe("validateHeroFile", () => {
  it("نوع و حجم", () => {
    expect(validateHeroFile({ type: "image/webp", size: 5 * MB })).toBeNull();
    expect(validateHeroFile({ type: "image/webp", size: 5 * MB + 1 })).toBe("size");
    expect(validateHeroFile({ type: "image/gif", size: 10 })).toBe("type");
    expect(validateHeroFile({ type: "image/png", size: 0 })).toBe("empty");
  });
});

describe("validateSlide", () => {
  it("اسلاید کامل خطا ندارد", () => {
    expect(validateSlide(draft())).toEqual({});
    expect(
      validateSlide(draft({ ctaLabel: "خرید", ctaHref: "/products", subtitle: "زیر" })),
    ).toEqual({});
  });
  it("تصویر و عنوان الزامی است؛ فایل انتخاب‌شده هم تصویر حساب می‌شود", () => {
    expect(validateSlide(draft({ imageKey: null, title: "  " }))).toEqual({
      image: "required",
      title: "required",
    });
    expect(validateSlide(draft({ imageKey: null, file: new File(["x"], "a.png") }))).toEqual({});
  });
  it("سقف طول فیلدها", () => {
    expect(validateSlide(draft({ title: "ا".repeat(101) })).title).toBe("tooLong");
    expect(validateSlide(draft({ title: "ا".repeat(100) })).title).toBeUndefined();
    expect(validateSlide(draft({ subtitle: "ا".repeat(201) })).subtitle).toBe("tooLong");
    expect(validateSlide(draft({ altText: "ا".repeat(201) })).altText).toBe("tooLong");
    expect(validateSlide(draft({ ctaLabel: "ا".repeat(41), ctaHref: "/a" })).ctaLabel).toBe(
      "tooLong",
    );
  });
  it("دکمه: یا هر دو یا هیچ‌کدام", () => {
    expect(validateSlide(draft({ ctaLabel: "خرید" })).ctaHref).toBe("ctaPair");
    expect(validateSlide(draft({ ctaHref: "/a" })).ctaLabel).toBe("ctaPair");
  });
  it("مقصد ناامن رد می‌شود", () => {
    for (const bad of ["javascript:alert(1)", "//evil.com", "products"])
      expect(validateSlide(draft({ ctaLabel: "x", ctaHref: bad })).ctaHref).toBe("href");
    expect(
      validateSlide(draft({ ctaLabel: "x", ctaHref: "https://a.com/x" })).ctaHref,
    ).toBeUndefined();
  });
});

describe("validateSlides", () => {
  const n = (k: number) => Array.from({ length: k }, (_, i) => draft({ uid: `u${i}` }));
  it("تعداد بین ۳ و ۱۰", () => {
    expect(validateSlides(n(2))).toMatchObject({ ok: false, count: "min" });
    expect(validateSlides(n(3))).toMatchObject({ ok: true, count: null });
    expect(validateSlides(n(10))).toMatchObject({ ok: true, count: null });
    expect(validateSlides(n(11))).toMatchObject({ ok: false, count: "max" });
    expect(validateSlides([])).toMatchObject({ ok: false, count: "min" });
  });
  it("خطای یک اسلاید کل را نامعتبر می‌کند و در اندیس خودش می‌آید", () => {
    const list = [...n(3)];
    list[1] = draft({ uid: "bad", title: "" });
    const v = validateSlides(list);
    expect(v.ok).toBe(false);
    expect(v.slides.map((e) => Object.keys(e).length)).toEqual([0, 1, 0]);
  });
});

describe("buildPayload", () => {
  it("متن‌ها trim می‌شوند و خالی‌ها null؛ id فقط برای موجود", () => {
    const out = buildPayload([
      draft({
        id: "x1",
        title: " عنوان ",
        altText: "  ",
        subtitle: " زیر ",
        ctaLabel: "",
        ctaHref: "",
      }),
      draft({ ctaLabel: " خرید ", ctaHref: " /p " }),
    ]);
    expect(out[0]).toEqual({
      id: "x1",
      imageKey: "settings/a.webp",
      altText: null,
      title: "عنوان",
      subtitle: "زیر",
      ctaLabel: null,
      ctaHref: null,
    });
    expect("id" in out[1]).toBe(false);
    expect(out[1]).toMatchObject({ ctaLabel: "خرید", ctaHref: "/p" });
  });
});

describe("draftsChanged", () => {
  const list = [saved("a"), saved("b"), saved("c")];
  it("بدون تغییر", () => {
    expect(draftsChanged(list, list.map(toDraft))).toBe(false);
  });
  it("تغییر متن، ترتیب، تعداد و فایل جدید", () => {
    const d = list.map(toDraft);
    expect(draftsChanged(list, [{ ...d[0], title: "جدید" }, d[1], d[2]])).toBe(true);
    expect(draftsChanged(list, moveItem(d, 0, 1))).toBe(true);
    expect(draftsChanged(list, d.slice(0, 2))).toBe(true);
    expect(draftsChanged(list, [{ ...d[0], file: new File(["x"], "a.png") }, d[1], d[2]])).toBe(
      true,
    );
  });
  it("فاصله‌ی اضافه تغییر حساب نمی‌شود", () => {
    const d = list.map(toDraft);
    expect(draftsChanged(list, [{ ...d[0], title: " T " }, d[1], d[2]])).toBe(false);
  });
});

describe("moveItem", () => {
  it("جابه‌جایی و محدوده", () => {
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 2, -1)).toEqual([1, 3, 2]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], 2, 1)).toEqual([1, 2, 3]);
  });
});
