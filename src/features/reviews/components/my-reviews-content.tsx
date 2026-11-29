"use client";

import Link from "next/link";
import { StateMessage } from "@/components/ui/state-message";
import { AccountError, AccountSkeleton } from "@/features/auth/components/account-views";
import { authStore } from "@/features/auth/auth-store";
import { useRequireAuth } from "@/features/auth/use-require-auth";
import { reviewsCopy as t } from "../copy";

/**
 * «نظرات من»: بک‌اند فهرست نظرهای کاربر در همه‌ی کالاها را نمی‌دهد (فقط نظر او برای هر کالا)،
 * پس این صفحه به صفحه‌ی کالا و سفارش‌ها راهنمایی می‌کند. مهمان به /login می‌رود.
 */
export function MyReviewsContent() {
  const auth = useRequireAuth("/account/reviews");
  if (auth.status === "error") {
    return <AccountError message={auth.error} onRetry={() => void authStore.refresh()} />;
  }
  if (auth.status !== "authenticated") return <AccountSkeleton />;
  return (
    <StateMessage>
      <p className="leading-8">{t.mine.notice}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-4">
        <Link href="/account/orders" className="text-brand underline underline-offset-4">
          {t.mine.goOrders}
        </Link>
        <Link href="/products" className="text-brand underline underline-offset-4">
          {t.mine.goShopping}
        </Link>
      </div>
    </StateMessage>
  );
}
