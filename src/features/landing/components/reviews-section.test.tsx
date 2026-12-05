import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ShowcaseEntry } from "../reviews";
import { ReviewsSectionView } from "./reviews-section";

const entries: ShowcaseEntry[] = [
  {
    product: { id: "p1", name: "کتانی آبی", slug: "blue" },
    review: {
      id: "r1",
      rating: 5,
      comment: "خیلی راحت بود",
      authorName: "علی",
      verifiedPurchase: true,
      createdAt: "2026-11-01T10:00:00.000Z",
      updatedAt: "2026-11-01T10:00:00.000Z",
      reply: null,
    },
  },
];

describe("ReviewsSectionView", () => {
  it("کارت نظر با نام، متن، خریدار و لینک کالا", () => {
    const out = renderToStaticMarkup(<ReviewsSectionView entries={entries} />);
    expect(out).toContain("نظر مشتریان");
    expect(out).toContain("خیلی راحت بود");
    expect(out).toContain("علی");
    expect(out).toContain("خریدار این کالا");
    expect(out).toContain('href="/products/blue"');
  });

  it("بدون نظر چیزی نمی‌سازد", () => {
    expect(renderToStaticMarkup(<ReviewsSectionView entries={[]} />)).toBe("");
  });
});
