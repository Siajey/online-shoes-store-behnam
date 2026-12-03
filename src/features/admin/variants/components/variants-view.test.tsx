import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminVariant } from "../types";
import { VariantList } from "./variants-view";

const base: AdminVariant = {
  id: "1",
  source: "manual",
  isManual: true,
  productId: null,
  sku: "SKU-1",
  title: "تنوع نمونه",
  price: 1000,
  stock: 3,
  isActive: true,
  attributes: [],
  override: null,
};
const noop = () => {};
const render = (v: AdminVariant) =>
  renderToStaticMarkup(
    <VariantList
      items={[v]}
      pending={null}
      busyId={null}
      onEdit={noop}
      onToggleActive={noop}
      onAsk={noop}
      onConfirm={noop}
    />,
  );

describe("VariantList", () => {
  it("برای دستیِ بدون محصول «حذف» نشان می‌دهد", () => {
    const html = render(base);
    expect(html).toContain("حذف");
    expect(html).not.toContain("غیرفعال‌سازی");
  });

  it("برای تنوع Dasht به‌جای حذف، غیرفعال‌سازی و آزادسازی override دارد", () => {
    const html = render({
      ...base,
      source: "dasht",
      isManual: false,
      override: { by: "admin", at: "2026-12-02T10:00:00Z" },
    });
    expect(html).toContain("غیرفعال‌سازی");
    expect(html).toContain("آزادسازی override");
    expect(html).not.toMatch(/>حذف</);
  });
});
