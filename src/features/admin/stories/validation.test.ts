import { describe, expect, it } from "vitest";
import { formatTehran, fromTehranInput, toTehranInput } from "./time";
import { EMPTY_STORY_INPUT } from "./types";
import { validateStory } from "./validation";

describe("زمان تهران", () => {
  it("به ISO با آفست و برعکس تبدیل می‌شود", () => {
    expect(fromTehranInput("2026-12-03T09:00")).toBe("2026-12-03T09:00:00+03:30");
    expect(toTehranInput("2026-12-03T05:30:00.000Z")).toBe("2026-12-03T09:00");
    expect(fromTehranInput("")).toBeNull();
    expect(fromTehranInput("2026-13-40T99:00")).toBeNull();
    expect(toTehranInput("bad")).toBe("");
    expect(formatTehran("bad")).toBe("");
  });
});

describe("validateStory", () => {
  it("در ساخت فیلدهای خالی را حذف و در ویرایش null می‌کند", () => {
    const input = { ...EMPTY_STORY_INPUT, title: " تازه ها " };
    expect(validateStory(input, "create")).toEqual({
      ok: true,
      value: { title: "تازه ها", isActive: true, position: 0 },
    });
    expect(validateStory(input, "edit")).toEqual({
      ok: true,
      value: {
        title: "تازه ها",
        caption: null,
        ctaLabel: null,
        ctaHref: null,
        isActive: true,
        position: 0,
      },
    });
  });

  it("دکمه باید هم متن و هم لینک امن داشته باشد", () => {
    const only = validateStory({ ...EMPTY_STORY_INPUT, ctaLabel: "خرید" }, "create");
    expect(only.ok).toBe(false);
    if (!only.ok) expect(only.errors.ctaHref).toBe("cta");
    const bad = validateStory(
      { ...EMPTY_STORY_INPUT, ctaLabel: "خرید", ctaHref: "javascript:1" },
      "create",
    );
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.ctaHref).toBe("href");
    const ok = validateStory(
      { ...EMPTY_STORY_INPUT, ctaLabel: "خرید", ctaHref: "/products" },
      "create",
    );
    expect(ok.ok).toBe(true);
  });

  it("زمان‌بندی: پایان بعد از شروع و حداکثر ۳۰ روز", () => {
    const base = { ...EMPTY_STORY_INPUT, startsAt: "2026-12-03T09:00" };
    const before = validateStory({ ...base, expiresAt: "2026-12-03T08:00" }, "create");
    expect(before.ok).toBe(false);
    const long = validateStory({ ...base, expiresAt: "2027-02-01T09:00" }, "create");
    expect(long.ok).toBe(false);
    const fine = validateStory({ ...base, expiresAt: "2026-12-04T09:00" }, "create");
    expect(fine).toMatchObject({ ok: true, value: { startsAt: "2026-12-03T09:00:00+03:30" } });
  });

  it("طول‌ها و ترتیب را بررسی می‌کند", () => {
    const r = validateStory(
      { ...EMPTY_STORY_INPUT, title: "a".repeat(41), caption: "b".repeat(201), position: "10000" },
      "create",
    );
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.errors).toEqual({ title: "tooLong", caption: "tooLong", position: "position" });
    expect(validateStory({ ...EMPTY_STORY_INPUT, position: "۱۲" }, "create")).toMatchObject({
      ok: true,
      value: { position: 12 },
    });
  });
});
