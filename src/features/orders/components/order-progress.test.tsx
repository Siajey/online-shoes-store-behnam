import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ordersCopy as t } from "../copy";
import { progressSteps } from "../progress";
import type { OrderDetail, OrderStatus } from "../types";
import { OrderProgress } from "./order-progress";

const base: OrderDetail = {
  shippingMethod: null,
  tracking: null,
  id: "o1",
  orderNumber: 1001,
  status: "pending_payment",
  itemCount: 1,
  total: 1000000,
  createdAt: "2026-11-16T10:30:00.000Z",
  paidAt: null,
  totals: {
    subtotal: 1000000,
    productDiscountTotal: 0,
    couponDiscount: 0,
    shippingFee: 0,
    total: 1000000,
  },
  couponCode: null,
  lines: [],
  address: { province: "تهران", city: "تهران", street: "آزادی", postalCode: "1234567890" },
  recipient: { name: "علی رضایی", phone: "09120000000" },
  carrier: null,
  trackingCode: null,
  canPay: false,
  expiresAt: null,
  timeline: [],
};

const withStatus = (status: OrderStatus, extra: Partial<OrderDetail> = {}): OrderDetail => ({
  ...base,
  status,
  ...extra,
});

describe("progressSteps", () => {
  it("سفارش تازه فقط مرحله‌ی ثبت را دارد", () => {
    const steps = progressSteps(withStatus("pending_payment"));
    expect(steps?.map((s) => s.reached)).toEqual([true, false, false, false]);
    expect(steps?.[0]?.current).toBe(true);
    expect(steps?.[0]?.date).toBe(base.createdAt);
  });

  it("پرداخت‌شده هنوز در مرحله‌ی ثبت است", () => {
    const steps = progressSteps(withStatus("paid"));
    expect(steps?.map((s) => s.reached)).toEqual([true, false, false, false]);
  });

  it("در حال پردازش دو مرحله و تاریخ از تاریخچه می‌گیرد", () => {
    const steps = progressSteps(
      withStatus("processing", {
        timeline: [{ status: "processing", note: null, at: "2026-11-17T08:00:00.000Z" }],
      }),
    );
    expect(steps?.map((s) => s.reached)).toEqual([true, true, false, false]);
    expect(steps?.[1]?.current).toBe(true);
    expect(steps?.[1]?.date).toBe("2026-11-17T08:00:00.000Z");
    expect(steps?.[2]?.date).toBeNull();
  });

  it("مرحله‌ی رسیده بدون ثبت در تاریخچه تاریخ ندارد", () => {
    const steps = progressSteps(withStatus("shipped"));
    expect(steps?.map((s) => s.reached)).toEqual([true, true, true, false]);
    expect(steps?.[1]?.date).toBeNull();
  });

  it("تحویل‌شده همه‌ی مراحل و تاریخ تحویل از رهگیری", () => {
    const steps = progressSteps(
      withStatus("delivered", {
        tracking: {
          carrier: null,
          trackingCode: null,
          trackingUrl: null,
          autoTracked: false,
          status: "delivered",
          deliveredAt: "2026-11-20T12:00:00.000Z",
          events: [],
        },
      }),
    );
    expect(steps?.every((s) => s.reached)).toBe(true);
    expect(steps?.[3]?.date).toBe("2026-11-20T12:00:00.000Z");
  });

  it("لغو و منقضی نوار ندارند", () => {
    expect(progressSteps(withStatus("cancelled"))).toBeNull();
    expect(progressSteps(withStatus("expired"))).toBeNull();
  });
});

describe("OrderProgress", () => {
  it("چهار مرحله و مرحله‌ی فعلی را نشان می‌دهد", () => {
    const out = renderToStaticMarkup(<OrderProgress order={withStatus("processing")} />);
    expect(out).toContain(t.progress.title);
    for (const label of [
      t.progress.placed,
      t.progress.processing,
      t.progress.shipped,
      t.progress.delivered,
    ]) {
      expect(out).toContain(label);
    }
    expect(out).toContain('aria-current="step"');
  });

  it("برای سفارش لغوشده چیزی نمی‌سازد", () => {
    expect(renderToStaticMarkup(<OrderProgress order={withStatus("cancelled")} />)).toBe("");
  });
});
