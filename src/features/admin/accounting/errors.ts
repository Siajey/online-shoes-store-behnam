import { isApiRequestError } from "@/lib/api/errors";
import { accountingCopy as t } from "./copy";

/** پیام فارسی ثابت برای کدهای شناخته‌شده؛ وگرنه پیام سرور یا متن پیش‌فرض. */
export function accountingError(error: unknown, fallback: string): string {
  if (!isApiRequestError(error)) return fallback;
  return t.server[error.code] ?? (error.message || fallback);
}
