/** شکل روش ارسال در API ادمین (مبلغ‌ها به تومان). فقط mapper این را می‌خواند. */
export type AdminShippingMethodDto = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  carrier: string;
  service: string;
  isActive?: boolean;
  position?: number;
  fallbackFee?: number | null;
  freeThreshold?: number | null;
  handlingFee?: number;
};
