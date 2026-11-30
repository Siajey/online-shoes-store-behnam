export type AdminShippingMethod = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  carrier: string;
  service: string;
  isActive: boolean;
  position: number;
  fallbackFee: number | null;
  freeThreshold: number | null;
  handlingFee: number;
};

/** مقدارهای فرم؛ همه متن‌اند تا کاربر آزادانه تایپ کند. */
export type MethodForm = {
  code: string;
  name: string;
  description: string;
  carrier: string;
  service: string;
  position: string;
  fallbackFee: string;
  freeThreshold: string;
  handlingFee: string;
  isActive: boolean;
};
