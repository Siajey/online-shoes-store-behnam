import type { BrandDto } from "./dto";
import type { Brand } from "./types";

/** برند بدون نام یا slug قابل نمایش و لینک‌دادن نیست و کنار گذاشته می‌شود. */
export function toBrands(data: readonly BrandDto[] | null | undefined): Brand[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((b) =>
    b?.id && b.name && b.slug
      ? [{ id: b.id, name: b.name, slug: b.slug, logoUrl: b.logoUrl || null }]
      : [],
  );
}
