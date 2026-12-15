import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AdminVariant } from "../types";
import { EMPTY_INPUT } from "../types";
import { VariantForm, VariantList } from "./variants-view";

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

describe("VariantForm: اتصال به محصول", () => {
  const renderForm = (editing: AdminVariant | null) =>
    renderToStaticMarkup(
      <VariantForm
        editing={editing}
        values={EMPTY_INPUT}
        errors={{}}
        pending={false}
        products={[{ value: "p1", label: "کفش نایک" }]}
        onChange={noop}
        onSubmit={noop}
        onCancel={noop}
      />,
    );

  it("ویرایش تنوعِ بدون محصول: انتخاب محصول و توضیح اتصال را نشان می‌دهد", () => {
    const html = renderForm(base);
    expect(html).toContain("محصول (اختیاری)");
    expect(html).toContain("کفش نایک");
    expect(html).toContain("انتقال");
  });
  it("کادر جست‌وجوی محصول فقط وقتی onProductSearch داده شود نشان داده می‌شود", () => {
    const without = renderForm(null);
    expect(without).not.toContain("جست‌وجوی محصول");
    const withSearch = renderToStaticMarkup(
      <VariantForm
        editing={null}
        values={EMPTY_INPUT}
        errors={{}}
        pending={false}
        products={[]}
        productQuery="نایک"
        onProductSearch={noop}
        onChange={noop}
        onSubmit={noop}
        onCancel={noop}
      />,
    );
    expect(withSearch).toContain("جست‌وجوی محصول (نام یا slug)");
    expect(withSearch).toContain('value="نایک"');
  });
  it("ویرایش تنوعِ وصل‌شده: انتخاب محصول ندارد", () => {
    expect(renderForm({ ...base, productId: "p9" })).not.toContain("محصول (اختیاری)");
  });
});
