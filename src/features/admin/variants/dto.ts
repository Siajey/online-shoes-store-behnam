/** تنوع در پنل ادمین (GET /admin/variants و پاسخ ساخت/ویرایش). */
export type VariantAttributeDto = { name: string; value: string };

export type AdminVariantDto = {
  id: string;
  source: string;
  externalId?: string | null;
  productId?: string | null;
  sku: string;
  title: string;
  price: number;
  stock: number;
  isActive: boolean;
  attributes?: VariantAttributeDto[];
  isManual?: boolean;
  override?: { by: string; at: string } | null;
  updatedAt?: string;
};

export type AdminVariantsPageDto = { items: AdminVariantDto[]; nextCursor?: string | null };

export type EditVariantResultDto = {
  variant: AdminVariantDto;
  unpublishedProductIds?: string[];
};
