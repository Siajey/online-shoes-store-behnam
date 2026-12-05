import { ordersCopy } from "./copy";
import type { OrderDetail, OrderStatus } from "./types";

export type ProgressKey = "placed" | "processing" | "shipped" | "delivered";

export type ProgressStep = {
  key: ProgressKey;
  label: string;
  /** مرحله انجام شده یا در جریان است. */
  reached: boolean;
  /** آخرین مرحله‌ی رسیده. */
  current: boolean;
  /** فقط تاریخ؛ اگر ثبت نشده باشد null. */
  date: string | null;
};

const KEYS: readonly ProgressKey[] = ["placed", "processing", "shipped", "delivered"];

/** چند مرحله از چهار مرحله رسیده است (لغو و منقضی نوار ندارند). */
const REACHED: Partial<Record<OrderStatus, number>> = {
  pending_payment: 1,
  paid: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
};

const TIMELINE_STATUS: Record<Exclude<ProgressKey, "placed">, OrderStatus> = {
  processing: "processing",
  shipped: "shipped",
  delivered: "delivered",
};

function dateOf(order: OrderDetail, key: ProgressKey): string | null {
  if (key === "placed") return order.createdAt;
  const hit = order.timeline.find((e) => e.status === TIMELINE_STATUS[key]);
  if (hit) return hit.at;
  if (key === "delivered") return order.tracking?.deliveredAt ?? null;
  return null;
}

/** مراحل نوار پیشرفت؛ برای سفارش لغو یا منقضی null برمی‌گرداند. */
export function progressSteps(order: OrderDetail): ProgressStep[] | null {
  const count = REACHED[order.status];
  if (count === undefined) return null;
  return KEYS.map((key, i) => {
    const reached = i < count;
    return {
      key,
      label: ordersCopy.progress[key],
      reached,
      current: i === count - 1,
      date: reached ? dateOf(order, key) : null,
    };
  });
}
