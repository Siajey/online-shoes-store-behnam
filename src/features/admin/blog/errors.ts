import { isApiRequestError } from "@/lib/api/errors";
import {
  MissingUploadFieldsError,
  StorageUploadError,
} from "@/features/admin/products/gallery/gallery-api";
import { adminBlogCopy as t } from "./copy";

const CODES: Record<string, string> = {
  BLOG_SLUG_TAKEN: t.api.slugTaken,
  BLOG_POST_NOT_PUBLISHABLE: t.api.notPublishable,
  BLOG_POST_INVALID: t.api.invalid,
  BLOG_POST_NOT_FOUND: t.api.notFound,
};

/** پیام فارسی برای خطای API یا آپلود؛ بقیه پیام سرور یا متن پیش‌فرض. */
export function blogErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof MissingUploadFieldsError) return t.api.uploadNoFields;
  if (error instanceof StorageUploadError) return t.api.uploadFailed;
  if (isApiRequestError(error)) return CODES[error.code] ?? (error.message || fallback);
  return fallback;
}

export const isSlugTaken = (error: unknown): boolean =>
  isApiRequestError(error) && error.code === "BLOG_SLUG_TAKEN";
