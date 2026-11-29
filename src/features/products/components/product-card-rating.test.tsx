import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProductCard } from "./product-card";

const base = { name: "کتانی", href: "/products/x", price: 1_000_000 };
const html = (rating?: { average: number; count: number }) =>
  renderToStaticMarkup(<ProductCard {...base} rating={rating} />);

describe("ProductCard: امتیاز", () => {
  it("با نظر، ستاره و تعداد نمایش داده می‌شود", () => {
    const out = html({ average: 4.5, count: 24 });
    expect(out).toContain('role="img"');
    expect(out).toContain("(۲۴)");
  });

  it("بدون نظر یا بدون rating چیزی نشان نمی‌دهد", () => {
    expect(html({ average: 0, count: 0 })).not.toContain('role="img"');
    expect(html()).not.toContain('role="img"');
  });
});
