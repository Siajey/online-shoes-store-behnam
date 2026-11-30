import { api } from "@/lib/api";
import { putToStorage, type UploadTargetDto } from "@/features/admin/products/gallery/gallery-api";
import type { AdminSettingsDto, AdminSlideDto, HeroUploadTargetDto } from "./dto";
import type { HeroSlideAdmin, SlideWrite } from "./types";

/** نوشتن CSRF می‌خواهد؛ خواندن فقط سشن ادمین. */
const withCsrf = { csrf: true } as const;

/** اسلاید بدون تصویر یا عنوان قابل ویرایش نیست و کنار گذاشته می‌شود. */
const toSlides = (dto: AdminSettingsDto | undefined): HeroSlideAdmin[] =>
  (dto?.hero?.slides ?? []).flatMap((s: AdminSlideDto) =>
    s.imageKey && s.imageUrl
      ? [
          {
            id: s.id,
            imageKey: s.imageKey,
            imageUrl: s.imageUrl,
            altText: s.altText ?? null,
            title: s.title ?? "",
            subtitle: s.subtitle ?? null,
            ctaLabel: s.ctaLabel ?? null,
            ctaHref: s.ctaHref ?? null,
          },
        ]
      : [],
  );

export async function getAdminSlides(signal?: AbortSignal): Promise<HeroSlideAdmin[]> {
  const { data } = await api.get<AdminSettingsDto>("/admin/settings", { signal });
  return toSlides(data);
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
 * فقط بعد از موفقیت همه‌ی آپلودها باید saveHeroSlides صدا زده شود.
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

/** کل لیست اسلایدها را جایگزین می‌کند (۳ تا ۱۰ اسلاید)؛ ترتیب آرایه ترتیب نمایش است. */
export async function saveHeroSlides(slides: SlideWrite[]): Promise<HeroSlideAdmin[]> {
  const { data } = await api.put<AdminSettingsDto>("/admin/settings/hero", {
    ...withCsrf,
    body: { slides },
  });
  return toSlides(data);
}

/** hero را خالی می‌کند (طرح پیش‌فرض سایت)؛ تصویرها پاک می‌شوند. */
export async function resetHero(): Promise<HeroSlideAdmin[]> {
  const { data } = await api.delete<AdminSettingsDto>("/admin/settings/hero", withCsrf);
  return toSlides(data);
}
