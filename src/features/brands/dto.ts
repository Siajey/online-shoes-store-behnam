/** شکل هر برند در GET /brands (docs: product-with-rating-v3.md). */
export type BrandDto = {
  id: string;
  name: string;
  slug: string;
  logoKey?: string | null;
  logoUrl?: string | null;
  imageUrl?: string | null;
};
