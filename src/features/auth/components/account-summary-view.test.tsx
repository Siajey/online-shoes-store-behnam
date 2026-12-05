import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { OrderSummary } from "@/features/orders/types";
import { AccountSummaryView } from "./account-summary-view";

const order: OrderSummary = {
  id: "o1",
  orderNumber: 1001,
  status: "processing",
  itemCount: 2,
  total: 1250000,
  createdAt: "2026-11-16T10:30:00.000Z",
  paidAt: null,
};

const view = (over: Partial<Parameters<typeof AccountSummaryView>[0]> = {}) =>
  renderToStaticMarkup(
    <AccountSummaryView
      orders={{ status: "ready", data: { items: [order], hasMore: false } }}
      address={{
        status: "ready",
        data: {
          id: "a1",
          province: "تهران",
          city: "تهران",
          street: "آزادی",
          postalCode: "1234567890",
          isDefault: true,
        },
      }}
      favourites={{
        status: "ready",
        data: [{ id: "p1", slug: "nike", name: "نایک", imageUrl: undefined }],
      }}
      {...over}
    />,
  );

describe("AccountSummaryView", () => {
  it("آمار، آخرین سفارش با لینک، آدرس و علاقه‌مندی را نشان می‌دهد", () => {
    const out = view();
    expect(out).toContain("آخرین سفارش‌ها");
    expect(out).toContain('href="/account/orders/o1"');
    expect(out).toContain("آدرس پیش‌فرض");
    expect(out).toContain('href="/products/nike"');
    expect(out).toContain("در حال پردازش");
  });

  it("بدون داده پیام خالی و لینک اقدام می‌دهد", () => {
    const out = view({
      orders: { status: "ready", data: { items: [], hasMore: false } },
      address: { status: "ready", data: null },
      favourites: { status: "ready", data: [] },
    });
    expect(out).toContain("هنوز سفارشی ثبت نکرده‌اید");
    expect(out).toContain("افزودن آدرس");
    expect(out).toContain("هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید");
  });

  it("خطای یک بخش بقیه را خراب نمی‌کند", () => {
    const out = view({ orders: { status: "error" } });
    expect(out).toContain("سفارش‌ها بارگذاری نشدند");
    expect(out).toContain("آدرس پیش‌فرض");
  });

  it("وقتی سفارش بیشتری هست کنار عدد + می‌آید", () => {
    const out = view({ orders: { status: "ready", data: { items: [order], hasMore: true } } });
    expect(out).toContain("۱+");
  });
});
