import { describe, expect, it } from "vitest";
import { toBrands } from "./mappers";

describe("toBrands", () => {
  it("برند و لوگو را نگاشت می‌کند", () => {
    expect(
      toBrands([
        { id: "1", name: "نایک", slug: "nike", logoUrl: "https://cdn.test/n.png", logoKey: "k" },
        { id: "2", name: "پوما", slug: "puma", logoUrl: null },
        { id: "3", name: "آدیداس", slug: "adidas" },
      ]),
    ).toEqual([
      { id: "1", name: "نایک", slug: "nike", logoUrl: "https://cdn.test/n.png" },
      { id: "2", name: "پوما", slug: "puma", logoUrl: null },
      { id: "3", name: "آدیداس", slug: "adidas", logoUrl: null },
    ]);
  });
  it("برند ناقص و پاسخ نامعتبر کنار گذاشته می‌شود", () => {
    expect(
      toBrands([
        { id: "1", name: "", slug: "x" },
        { id: "", name: "a", slug: "a" },
      ]),
    ).toEqual([]);
    expect(toBrands(undefined)).toEqual([]);
    expect(toBrands(null)).toEqual([]);
  });
});
