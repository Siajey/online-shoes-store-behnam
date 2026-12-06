import type { Product } from "@/features/products/types";
import { ASIDE_TILES, type AsideTile } from "./hero-slides";
import { heroCopy } from "./hero-copy";

/** کارت محصولِ «خبر داغ»؛ فقط از داده‌ی همین API محصولات ساخته می‌شود. */
export type ProductTile = {
  kind: "product";
  id: string;
  eyebrow: string;
  title: string;
  price: number;
  originalPrice?: number;
  discountLabel?: string;
  imageUrl?: string;
  href: string;
  cta: string;
  tone: "surface" | "brand";
};

export type AsideItem = AsideTile | ProductTile;

export const isProductTile = (item: AsideItem): item is ProductTile =>
  "kind" in item && item.kind === "product";

/** درصد تخفیف؛ صفر اگر تخفیف واقعی نیست. */
export function discountPercent(p: Pick<Product, "price" | "originalPrice">): number {
  if (!p.originalPrice || p.originalPrice <= p.price) return 0;
  return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
}

/** محصول موجود با بیشترین درصد تخفیف؛ اگر هیچ محصولی تخفیف ندارد null. */
export function pickHotDiscount(products: readonly Product[]): Product | null {
  let best: Product | null = null;
  let bestPct = 0;
  for (const p of products) {
    if (!p.available) continue;
    const pct = discountPercent(p);
    if (pct > bestPct) {
      best = p;
      bestPct = pct;
    }
  }
  return best;
}

function productTile(p: Product, eyebrow: string, tone: ProductTile["tone"]): ProductTile {
  return {
    kind: "product",
    id: `hot-${p.id}`,
    eyebrow,
    title: p.name,
    price: p.price,
    originalPrice: discountPercent(p) > 0 ? p.originalPrice : undefined,
    discountLabel: discountPercent(p) > 0 ? p.discountLabel : undefined,
    imageUrl: p.imageUrl,
    href: `/products/${p.slug}`,
    cta: heroCopy.hotCta,
    tone,
  };
}

/**
 * دو کارت کنار اسلایدر: داغ‌ترین تخفیف و پرفروش‌ترین محصول.
 * هر کدام داده نداشت، کارت ثابت قبلی جایش می‌ماند.
 */
export function buildAside(
  discounted: readonly Product[],
  bestSeller: Product | null,
): AsideItem[] {
  const hot = pickHotDiscount(discounted);
  const first: AsideItem = hot ? productTile(hot, heroCopy.hotEyebrow, "brand") : ASIDE_TILES[0];
  const second: AsideItem = bestSeller
    ? productTile(bestSeller, heroCopy.bestEyebrow, "surface")
    : ASIDE_TILES[1];
  return [first, second];
}
