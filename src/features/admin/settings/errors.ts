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

/**
 * پیام SETTING_INVALID بک‌اند مثل «Invalid setting: title (slide index: 1).»
 * دلیل و شماره‌ی اسلاید (از صفر) را از متن درمی‌آورد.
 */
export function parseSettingInvalid(
  message: string,
): { reason: string; slideIndex?: number } | null {
  const m = /Invalid setting:\s*(\w+)(?:\s*\(slide index:\s*(\d+)\))?/i.exec(message);
  if (!m) return null;
  return { reason: m[1], slideIndex: m[2] === undefined ? undefined : Number(m[2]) };
}

function settingInvalidMessage(message: string): string | null {
  const parsed = parseSettingInvalid(message);
  const reason = parsed && t.serverReasons[parsed.reason];
  if (!parsed || !reason) return null;
  return parsed.slideIndex === undefined
    ? reason
    : `${t.slideLabel(parsed.slideIndex + 1)}: ${reason}`;
}

/** پیام قابل‌اقدام برای ادمین؛ اسلایدهای ذخیره‌شده‌ی قبلی در هر خطا دست‌نخورده می‌مانند. */
export function heroErrorMessage(error: unknown, fallback: string = t.errors.saveFailed): string {
  if (error instanceof MissingUploadFieldsError) return t.errors.badTarget;
  if (error instanceof StorageUploadError) return t.errors.uploadFailed;
  if (isApiRequestError(error)) {
    if (error.code === "SETTING_INVALID") return settingInvalidMessage(error.message) ?? fallback;
    return CODES[error.code] ?? (error.message || fallback);
  }
  return fallback;
}
