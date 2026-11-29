import {
  MissingUploadFieldsError,
  StorageUploadError,
} from "@/features/admin/products/gallery/gallery-api";
import { isApiRequestError } from "@/lib/api/errors";
import { adminSettingsCopy as t } from "./copy";

const CODES: Record<string, string> = {
  FILE_NOT_FOUND: t.errors.fileNotFound,
  FILE_TOO_LARGE: t.errors.fileTooLarge,
  FILE_TYPE_NOT_ALLOWED: t.errors.fileTypeNotAllowed,
};

/** پیام قابل‌اقدام برای ادمین؛ تصویر ذخیره‌شده‌ی قبلی در هر خطا دست‌نخورده می‌ماند. */
export function heroErrorMessage(error: unknown, fallback: string = t.errors.saveFailed): string {
  if (error instanceof MissingUploadFieldsError) return t.errors.badTarget;
  if (error instanceof StorageUploadError) return t.errors.uploadFailed;
  if (isApiRequestError(error)) return CODES[error.code] ?? (error.message || fallback);
  return fallback;
}
