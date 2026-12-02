import { Suspense } from "react";
import { AddedToast } from "@/features/cart/added-toast";
import { MobileNav, MobileNavBar } from "@/components/layout/mobile-nav";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/** چیدمان صفحه‌های فروشگاه (هدر، فوتر و منوی پایین موبایل). پنل ادمین بعداً چیدمان جدا دارد. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <OfflineBanner />
      <SiteHeader />
      <div className="pb-28 lg:pb-0">
        {children}
        <SiteFooter />
      </div>
      <AddedToast />
      {/* MobileNav آدرس زمان درخواست را می‌خواند؛ تا برسد، منو بدون حالت «فعال» نشان داده می‌شود. */}
      <Suspense fallback={<MobileNavBar pathname={null} />}>
        <MobileNav />
      </Suspense>
    </>
  );
}
