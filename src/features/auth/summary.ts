import type { OrderSummary } from "@/features/orders/types";

/** وضعیت بارگذاری یک بخش از خلاصه؛ خطای یک بخش بقیه را خراب نمی‌کند. */
export type Load<T> = { status: "loading" } | { status: "error" } | { status: "ready"; data: T };

export type OrderCounts = { processing: number; shipped: number; delivered: number };

/** شمارش از فهرست داده‌شده. «در حال پردازش» هم پرداخت‌شده‌ها را شامل می‌شود. */
export function countOrders(orders: readonly OrderSummary[]): OrderCounts {
  const counts: OrderCounts = { processing: 0, shipped: 0, delivered: 0 };
  for (const o of orders) {
    if (o.status === "paid" || o.status === "processing") counts.processing += 1;
    else if (o.status === "shipped") counts.shipped += 1;
    else if (o.status === "delivered") counts.delivered += 1;
  }
  return counts;
}

/** آدرس پیش‌فرض؛ اگر هیچ‌کدام پیش‌فرض نبود اولین آدرس، و اگر نبود null. */
export function pickDefaultAddress<T extends { isDefault: boolean }>(
  addresses: readonly T[],
): T | null {
  return addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
}
