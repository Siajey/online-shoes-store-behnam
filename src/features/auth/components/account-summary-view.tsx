import { SmartImage } from "@/components/ui/smart-image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Address } from "@/features/addresses/types";
import { ordersCopy } from "@/features/orders/copy";
import { formatOrderDate } from "@/features/orders/format";
import { price, StatusBadge, Thumb } from "@/features/orders/components/order-parts";
import type { Product } from "@/features/products/types";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { authCopy } from "../copy";
import { countOrders, type Load } from "../summary";
import type { SummaryOrders } from "../use-account-summary";

const t = authCopy.summary;

export type SummaryFavourites = readonly Pick<Product, "id" | "slug" | "name" | "imageUrl">[];

type Props = {
  orders: Load<SummaryOrders>;
  address: Load<Address | null>;
  favourites: Load<SummaryFavourites>;
};

const Card = ({
  title,
  action,
  children,
}: {
  title: string;
  action?: { href: string; label: string };
  children: ReactNode;
}) => (
  <section className="rounded-card bg-surface flex flex-col gap-4 p-5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-medium lg:text-lg">{title}</h2>
      {action && (
        <Link href={action.href} className="text-brand text-sm hover:underline">
          {action.label}
        </Link>
      )}
    </div>
    {children}
  </section>
);

const Muted = ({ children }: { children: ReactNode }) => (
  <p className="text-fg-muted text-sm">{children}</p>
);

const Pulse = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={cn(
      "bg-surface-2 block animate-pulse rounded-lg motion-reduce:animate-none",
      className,
    )}
  />
);

function Stats({ orders }: { orders: Load<SummaryOrders> }) {
  const counts = orders.status === "ready" ? countOrders(orders.data.items) : null;
  const more = orders.status === "ready" && orders.data.hasMore ? "+" : "";
  const cards = [
    { label: t.processing, n: counts?.processing, tone: "text-warn" },
    { label: t.shipped, n: counts?.shipped, tone: "text-brand" },
    { label: t.delivered, n: counts?.delivered, tone: "text-ok" },
  ];
  return (
    <ul aria-label={t.statsLabel} className="grid grid-cols-3 gap-3">
      {cards.map((c) => (
        <li key={c.label}>
          <Link
            href="/account/orders"
            className="rounded-card bg-surface hover:bg-surface-2 focus-visible:outline-brand flex h-full flex-col gap-1 p-4 transition-colors focus-visible:outline-2 motion-reduce:transition-none"
          >
            <span className="text-fg-muted text-xs lg:text-sm">{c.label}</span>
            {orders.status === "loading" ? (
              <Pulse className="mt-1 h-7 w-8" />
            ) : (
              <span className={cn("text-2xl font-semibold lg:text-3xl", c.tone)}>
                {c.n === undefined ? "—" : `${toPersianDigits(c.n)}${more}`}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function LatestOrders({ orders }: { orders: Load<SummaryOrders> }) {
  return (
    <Card title={t.latestOrders} action={{ href: "/account/orders", label: t.viewAll }}>
      {orders.status === "loading" && <Pulse className="h-24 w-full" />}
      {orders.status === "error" && <Muted>{t.ordersError}</Muted>}
      {orders.status === "ready" &&
        (orders.data.items.length === 0 ? (
          <div className="flex flex-col items-start gap-2">
            <Muted>{t.noOrders}</Muted>
            <Link href="/products" className="text-brand text-sm hover:underline">
              {t.startShopping}
            </Link>
          </div>
        ) : (
          <ul className="divide-line flex flex-col divide-y">
            {orders.data.items.slice(0, 3).map((o) => (
              <li key={o.id}>
                <Link
                  href={`/account/orders/${o.id}`}
                  className="focus-visible:outline-brand flex items-center gap-3 py-3 first:pt-0 last:pb-0 focus-visible:outline-2"
                >
                  <Thumb src={o.imageUrl} alt="" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-sm font-medium">
                      {ordersCopy.orderNumber(toPersianDigits(o.orderNumber))}
                    </span>
                    <span className="text-fg-muted text-xs">{formatOrderDate(o.createdAt)}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1.5">
                    <StatusBadge status={o.status} />
                    <span className="text-sm font-medium">{price(o.total)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
    </Card>
  );
}

function DefaultAddress({ address }: { address: Load<Address | null> }) {
  return (
    <Card title={t.defaultAddress} action={{ href: "/account/addresses", label: t.manage }}>
      {address.status === "loading" && <Pulse className="h-16 w-full" />}
      {address.status === "error" && <Muted>{t.addressError}</Muted>}
      {address.status === "ready" &&
        (address.data ? (
          <div className="text-sm leading-7">
            <p className="font-medium">
              {address.data.province}، {address.data.city}
            </p>
            <p className="text-fg-secondary">{address.data.street}</p>
            <p className="text-fg-muted">{t.postal(toPersianDigits(address.data.postalCode))}</p>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <Muted>{t.noAddress}</Muted>
            <Link href="/account/addresses" className="text-brand text-sm hover:underline">
              {t.addAddress}
            </Link>
          </div>
        ))}
    </Card>
  );
}

function Favourites({ favourites }: { favourites: Load<SummaryFavourites> }) {
  return (
    <Card title={t.favourites} action={{ href: "/favourites", label: t.view }}>
      {favourites.status === "loading" && <Pulse className="h-20 w-full" />}
      {favourites.status === "error" && <Muted>{t.favouritesError}</Muted>}
      {favourites.status === "ready" &&
        (favourites.data.length === 0 ? (
          <Muted>{t.noFavourites}</Muted>
        ) : (
          <ul className="flex gap-3">
            {favourites.data.slice(0, 3).map((p) => (
              <li key={p.id}>
                <Link
                  href={`/products/${p.slug}`}
                  aria-label={p.name}
                  className="bg-surface-2 focus-visible:outline-brand relative block size-20 overflow-hidden rounded-xl focus-visible:outline-2"
                >
                  {p.imageUrl ? (
                    <SmartImage src={p.imageUrl} alt="" sizes="80px" className="object-cover" />
                  ) : (
                    <ImagePlaceholder />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ))}
    </Card>
  );
}

/** خلاصه‌ی حساب طبق طراحی: آمار، آخرین سفارش‌ها، آدرس پیش‌فرض و علاقه‌مندی‌ها. */
export function AccountSummaryView({ orders, address, favourites }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Stats orders={orders} />
      <LatestOrders orders={orders} />
      <div className="grid gap-4 md:grid-cols-2">
        <DefaultAddress address={address} />
        <Favourites favourites={favourites} />
      </div>
    </div>
  );
}
