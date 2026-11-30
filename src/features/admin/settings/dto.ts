/** شکل پاسخ‌های ادمین تنظیمات سایت (docs: settings-hero-v2.md). */
export type AdminSlideDto = {
  id: string;
  imageKey: string | null;
  imageUrl: string | null;
  altText: string | null;
  title: string | null;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
};

export type AdminSettingsDto = { hero: { slides: AdminSlideDto[] } };

/**
 * پاسخ POST /admin/settings/images/upload-url. بسته به بک‌اند یکی از دو شکل می‌آید:
 * PUT مستقیم (url + headers) یا presigned POST (uploadUrl + fields).
 */
export type HeroUploadTargetDto = {
  key: string;
  method?: "PUT" | "POST";
  url?: string;
  uploadUrl?: string;
  fields?: Record<string, string>;
  headers?: Record<string, string>;
  expiresInSeconds: number;
  publicUrl: string;
};
