import { describe, expect, it } from "vitest";
import type { OrderStatus, OrderSummary } from "@/features/orders/types";
import { countOrders, pickDefaultAddress } from "./summary";

const order = (status: OrderStatus): OrderSummary => ({
  id: status,
  orderNumber: 1,
  status,
  itemCount: 1,
  total: 1000,
  createdAt: "2026-11-16T10:30:00.000Z",
  paidAt: null,
});

describe("countOrders", () => {
  it("پرداخت‌شده و در حال پردازش با هم شمرده می‌شوند", () => {
    const c = countOrders([
      order("paid"),
      order("processing"),
      order("shipped"),
      order("delivered"),
      order("delivered"),
      order("cancelled"),
      order("pending_payment"),
    ]);
    expect(c).toEqual({ processing: 2, shipped: 1, delivered: 2 });
  });
  it("فهرست خالی صفر می‌دهد", () => {
    expect(countOrders([])).toEqual({ processing: 0, shipped: 0, delivered: 0 });
  });
});

describe("pickDefaultAddress", () => {
  it("پیش‌فرض را برمی‌دارد و در نبودش اولی را", () => {
    expect(pickDefaultAddress([{ isDefault: false }, { isDefault: true }])).toEqual({
      isDefault: true,
    });
    expect(pickDefaultAddress([{ isDefault: false }])).toEqual({ isDefault: false });
    expect(pickDefaultAddress([])).toBeNull();
  });
});
