/** GET /admin/categories (TaxonomyPresenter.adminCategory): فهرست تخت، نه درخت. */
export type AdminCategoryDto = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  imageKey?: string | null;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
};

/** GET /admin/brands (TaxonomyPresenter.adminBrand) */
export type AdminBrandDto = {
  id: string;
  name: string;
  slug: string;
  logoKey: string | null;
  logoUrl?: string | null;
  imageKey?: string | null;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
};
