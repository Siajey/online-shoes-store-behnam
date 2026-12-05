"use client";

import { useEffect, useState } from "react";
import { listAddresses } from "@/features/addresses/api";
import type { Address } from "@/features/addresses/types";
import { listOrders } from "@/features/orders/api";
import type { OrderSummary } from "@/features/orders/types";
import { pickDefaultAddress, type Load } from "./summary";

export type SummaryOrders = { items: readonly OrderSummary[]; hasMore: boolean };

/** آخرین سفارش‌ها و آدرس پیش‌فرض؛ هر کدام جدا بارگذاری می‌شود. */
export function useAccountSummary(): {
  orders: Load<SummaryOrders>;
  address: Load<Address | null>;
} {
  const [orders, setOrders] = useState<Load<SummaryOrders>>({ status: "loading" });
  const [address, setAddress] = useState<Load<Address | null>>({ status: "loading" });

  useEffect(() => {
    const ctrl = new AbortController();
    listOrders()
      .then((page) => {
        if (ctrl.signal.aborted) return;
        setOrders({
          status: "ready",
          data: { items: page.items, hasMore: page.nextCursor !== null },
        });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setOrders({ status: "error" });
      });
    listAddresses(ctrl.signal)
      .then((list) => {
        if (ctrl.signal.aborted) return;
        setAddress({ status: "ready", data: pickDefaultAddress(list) });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setAddress({ status: "error" });
      });
    return () => ctrl.abort();
  }, []);

  return { orders, address };
}
