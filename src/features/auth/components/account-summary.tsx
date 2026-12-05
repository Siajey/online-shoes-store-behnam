"use client";

import { useFavouritesList } from "@/features/favourites/use-favourites";
import type { Load } from "../summary";
import { useAccountSummary } from "../use-account-summary";
import { AccountSummaryView, type SummaryFavourites } from "./account-summary-view";

/** خلاصه‌ی حساب: داده را می‌گیرد و به نمای خالص می‌دهد. */
export function AccountSummary() {
  const { orders, address } = useAccountSummary();
  const list = useFavouritesList();
  const favourites: Load<SummaryFavourites> =
    list.status === "ready"
      ? { status: "ready", data: list.items }
      : list.status === "error"
        ? { status: "error" }
        : { status: "loading" };
  return <AccountSummaryView orders={orders} address={address} favourites={favourites} />;
}
