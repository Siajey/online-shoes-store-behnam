import { api } from "@/lib/api";
import { putToStorage, type UploadTargetDto } from "@/features/admin/products/gallery/gallery-api";
import type { AdminHeroDto, AdminSettingsDto, HeroUploadTargetDto } from "./dto";
import type { HeroSettings, HeroUpdate } from "./types";

/** نوشتن CSRF می‌خواهد؛ خواندن فقط سشن ادمین. */
const withCsrf = { csrf: true } as const;

const toHero = (dto: AdminHeroDto): HeroSettings => ({
  imageKey: dto.imageKey ?? null,
  imageUrl: dto.imageUrl ?? null,
  altText: dto.altText ?? null,
});

export async function getAdminHero(signal?: AbortSignal): Promise<HeroSettings> {
  const { data } = await api.get<AdminSettingsDto>("/admin/settings", { signal });
  return toHero(data.hero);
}

/** آدرس و هدرهای آپلود را از سرور بگیرید؛ خودتان نسازید. */
export async function requestHeroUpload(file: { type: string; size: number }) {
  const { data } = await api.post<HeroUploadTargetDto>("/admin/settings/images/upload-url", {
    ...withCsrf,
    body: { contentType: file.type, sizeBytes: file.size },
  });
  return data;
}

/**
 * آپلود مستقیم به استوریج و برگرداندن key. این تابع hero را ذخیره نمی‌کند؛
 * فقط بعد از موفقیت آپلود باید updateHero صدا زده شود.
 */
export async function uploadHeroImage(file: File): Promise<string> {
  const target = await requestHeroUpload(file);
  const adapted: UploadTargetDto = {
    key: target.key,
    uploadUrl: target.uploadUrl ?? target.url ?? "",
    method: target.method ?? (target.fields ? "POST" : "PUT"),
    fields: target.fields,
    headers: target.headers,
    expiresInSeconds: target.expiresInSeconds,
    publicUrl: target.publicUrl,
  };
  await putToStorage(adapted, file);
  return target.key;
}

export async function updateHero(body: HeroUpdate): Promise<HeroSettings> {
  const { data } = await api.put<AdminSettingsDto>("/admin/settings/hero", { ...withCsrf, body });
  return toHero(data.hero);
}

/** تصویر و متن جایگزین را پاک می‌کند؛ تکرارش بی‌خطر است. */
export async function removeHeroImage(): Promise<HeroSettings> {
  const { data } = await api.delete<AdminSettingsDto>("/admin/settings/hero/image", withCsrf);
  return toHero(data.hero);
}
