import { beforeEach, describe, expect, it, vi } from "vitest";

const get = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api", () => ({ api: { get } }));
vi.mock("@/features/categories/api", () => ({ fetchCategories: () => Promise.resolve([]) }));

import { fetchProducts } from "./api";

describe("fetchProducts: امتیاز و برچسب", () => {
  beforeEach(() => {
    get.mockReset();
    get.mockResolvedValue({ data: { items: [], nextCursor: null } });
  });

  it("minRating، tag و مرتب‌سازی امتیاز را به بک‌اند می‌فرستد", async () => {
    await fetchProducts({ minRating: 4, tag: "best_seller", sort: "rating-desc" });
    expect(get).toHaveBeenCalledWith(
      "/products",
      expect.objectContaining({
        query: expect.objectContaining({
          minRating: 4,
          tag: "best_seller",
          sort: "rating:desc,createdAt:desc",
        }),
      }),
    );
  });

  it("مرتب‌سازی تعداد نظر", async () => {
    await fetchProducts({ sort: "reviews-desc" });
    expect(get).toHaveBeenCalledWith(
      "/products",
      expect.objectContaining({
        query: expect.objectContaining({ sort: "reviewCount:desc,createdAt:desc" }),
      }),
    );
  });
});
