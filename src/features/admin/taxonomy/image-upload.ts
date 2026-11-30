import { api } from "@/lib/api";
import { isApiRequestError } from "@/lib/api/errors";
import {
  MissingUploadFieldsError,
  putToStorage,
  StorageUploadError,
  type UploadTargetDto,
} from "@/features/admin/products/gallery/gallery-api";
import { taxonomyCopy as t } from "./copy";

/** نوع تصویر: دسته، لوگوی برند، کاور برند. سیاست‌ها مثل بک‌اند (taxonomy-image-uploads). */
export type ImageKind = "category" | "brand_logo" | "brand_cover";

const MB = 1024 * 1024;
const ALL = ["image/jpeg", "image/png", "image/webp"] as const;

export const IMAGE_POLICIES: Record<ImageKind, { types: readonly string[]; maxBytes: number }> = {
  category: { types: ALL, maxBytes: 5 * MB },
  brand_cover: { types: ALL, maxBytes: 5 * MB },
  brand_logo: { types: ["image/png", "image/webp"], maxBytes: MB },
};

export type ImageProblem = "type" | "size" | "empty";

export function checkImage(
  kind: ImageKind,
  file: { type: string; size: number },
): ImageProblem | null {
  const policy = IMAGE_POLICIES[kind];
  if (!policy.types.includes(file.type)) return "type";
  if (file.size <= 0) return "empty";
  if (file.size > policy.maxBytes) return "size";
  return null;
}

/** گرفتن آدرس و فیلدهای امضاشده‌ی آپلود (presigned POST). */
async function requestUpload(kind: ImageKind, file: { type: string; size: number }) {
  const common = { contentType: file.type, sizeBytes: file.size };
  const [path, body] =
    kind === "category"
      ? ["/admin/categories/images/upload-url", common]
      : [
          "/admin/brands/images/upload-url",
          { kind: kind === "brand_logo" ? "logo" : "cover", ...common },
        ];
  const { data } = await api.post<UploadTargetDto>(path, { csrf: true, body });
  return data;
}

/** آپلود مستقیم به استوریج و برگرداندن key. هیچ رکوردی را ذخیره نمی‌کند. */
export async function uploadTaxonomyImage(kind: ImageKind, file: File): Promise<string> {
  const target = await requestUpload(kind, file);
  await putToStorage(target, file);
  return target.key;
}

/** انتخاب ادمین برای یک تصویر: فایل جدید، یا حذف تصویر فعلی. */
export type ImageChoice = { file: File | null; removed: boolean };

/**
 * کلیدی که باید به بک‌اند برود: رشته (تصویر جدید، پس از آپلود)، null (حذف)،
 * یا undefined (بدون تغییر؛ فیلد اصلاً فرستاده نمی‌شود).
 */
export async function resolveImageKey(
  kind: ImageKind,
  choice: ImageChoice,
): Promise<string | null | undefined> {
  if (choice.file) return uploadTaxonomyImage(kind, choice.file);
  if (choice.removed) return null;
  return undefined;
}

const CODES: Record<string, string> = {
  FILE_NOT_FOUND: t.images.fileNotFound,
  FILE_TOO_LARGE: t.images.fileTooLarge,
  FILE_TYPE_NOT_ALLOWED: t.images.fileTypeNotAllowed,
};

/** پیام فارسی برای خطای آپلود یا ذخیره؛ بقیه‌ی خطاها پیام سرور یا متن پیش‌فرض. */
export function taxonomyErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof MissingUploadFieldsError) return t.images.uploadNoFields;
  if (error instanceof StorageUploadError) return t.images.uploadFailed;
  if (isApiRequestError(error)) return CODES[error.code] ?? (error.message || fallback);
  return fallback;
}
