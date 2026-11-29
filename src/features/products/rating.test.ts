import { describe, expect, it } from "vitest";
import type { ProductListItemDto } from "./dto";
import { activeFilterCount, filterFields, parseProductFilters, productsHref } from "./filters";
import { toProduct } from "./mappers";

const dto: ProductListItemDto = {
  id: "p1",
  type: "shoe",
  name: "کفش",
  slug: "shoe",
  categoryId: null,
  brandId: null,
  primaryImage: null,
  minPrice: 1000,
  maxPrice: 1000,
  inStock: true,
  details: null,
};

describe("امتیاز محصول در mapper", () => {
  it("meta.rating را به مدل می‌برد", () => {
    const p = toProduct({
      ...dto,
      meta: {
        tags: [],
        rating: { average: 4.5, count: 24 },
        pricing: {
          minPrice: 1000,
          maxPrice: 1000,
          finalMinPrice: 1000,
          finalMaxPrice: 1000,
          hasDiscount: false,
          maxDiscountPercent: 0,
        },
      },
    });
    expect(p.rating).toEqual({ average: 4.5, count: 24 });
  });

  it("بدون meta.rating، rating تعریف نمی‌شود", () => {
    expect(toProduct(dto).rating).toBeUndefined();
  });
});

describe("فیلتر امتیاز و برچسب در آدرس", () => {
  it("minRating فقط ۱ تا ۵ را می‌پذیرد", () => {
    expect(parseProductFilters({ minRating: "4" }).minRating).toBe(4);
    expect(parseProductFilters({ minRating: "۳" }).minRating).toBe(3);
    expect(parseProductFilters({ minRating: "0" }).minRating).toBeUndefined();
    expect(parseProductFilters({ minRating: "6" }).minRating).toBeUndefined();
    expect(parseProductFilters({ minRating: "" }).minRating).toBeUndefined();
  });

  it("tag فقط از برچسب‌های شناخته‌شده", () => {
    expect(parseProductFilters({ tag: "best_seller" }).tag).toBe("best_seller");
    expect(parseProductFilters({ tag: "hacked" }).tag).toBeUndefined();
  });

  it("مرتب‌سازی جدید شناخته می‌شود", () => {
    expect(parseProductFilters({ sort: "rating-desc" }).sort).toBe("rating-desc");
    expect(parseProductFilters({ sort: "reviews-desc" }).sort).toBe("reviews-desc");
  });

  it("در آدرس و فیلترهای فعال می‌آید", () => {
    const f = parseProductFilters({ minRating: "4", tag: "popular" });
    expect(activeFilterCount(f)).toBe(2);
    expect(filterFields(f)).toEqual([
      { name: "minRating", value: "4" },
      { name: "tag", value: "popular" },
    ]);
    expect(productsHref({}, { minRating: 4 })).toBe("/products?minRating=4");
  });
});
