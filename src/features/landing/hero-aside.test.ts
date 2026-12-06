import { describe, expect, it } from "vitest";
import type { Product } from "@/features/products/types";
import { buildAside, discountPercent, isProductTile, pickHotDiscount } from "./hero-aside";
import { ASIDE_TILES } from "./hero-slides";

const p = (over: Partial<Product> & { id: string }): Product =>
  ({
    slug: `s-${over.id}`,
    name: `کفش ${over.id}`,
    price: 1000,
    available: true,
    ...over,
  }) as Product;

describe("discountPercent", () => {
  it("درصد را گرد می‌کند و بدون تخفیف صفر است", () => {
    expect(discountPercent({ price: 800, originalPrice: 1000 })).toBe(20);
    expect(discountPercent({ price: 1000 })).toBe(0);
    expect(discountPercent({ price: 1200, originalPrice: 1000 })).toBe(0);
  });
});

describe("pickHotDiscount", () => {
  it("بیشترین درصدِ محصول موجود را برمی‌گزیند", () => {
    const list = [
      p({ id: "a", price: 900, originalPrice: 1000 }),
      p({ id: "b", price: 500, originalPrice: 1000, available: false }),
      p({ id: "c", price: 600, originalPrice: 1000 }),
    ];
    expect(pickHotDiscount(list)?.id).toBe("c");
  });
  it("بدون تخفیف null", () => {
    expect(pickHotDiscount([p({ id: "a" })])).toBeNull();
    expect(pickHotDiscount([])).toBeNull();
  });
});

describe("buildAside", () => {
  it("با داده هر دو کارت محصول‌اند", () => {
    const [a, b] = buildAside(
      [p({ id: "a", price: 700, originalPrice: 1000, discountLabel: "۳۰٪ تخفیف" })],
      p({ id: "z", imageUrl: "https://x/y.webp" }),
    );
    expect(isProductTile(a) && a.href).toBe("/products/s-a");
    expect(isProductTile(a) && a.originalPrice).toBe(1000);
    expect(isProductTile(b) && b.href).toBe("/products/s-z");
    expect(isProductTile(b) && b.originalPrice).toBeUndefined();
  });
  it("بدون داده به کارت‌های ثابت برمی‌گردد", () => {
    expect(buildAside([], null)).toEqual([ASIDE_TILES[0], ASIDE_TILES[1]]);
  });
});
