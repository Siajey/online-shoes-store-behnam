/** شکل پاسخ‌های ادمین تنظیمات سایت (docs: settings-api-front-end.md). */
export type AdminHeroDto = {
  imageKey: string | null;
  imageUrl: string | null;
  altText: string | null;
};

export type AdminSettingsDto = { hero: AdminHeroDto };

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
