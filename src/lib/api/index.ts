import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { resolveApiBaseUrl } from "./base-url";
import { emitAuthLost } from "./auth-events";
import { createApiClient } from "./client";

/** نمونه‌ی آماده برای کل برنامه. آدرس فقط هنگام اولین درخواست از env خوانده می‌شود. */
export const api = createApiClient({
  baseUrl: () =>
    resolveApiBaseUrl({
      isServer: typeof window === "undefined",
      publicApiUrl: env.NEXT_PUBLIC_API_URL,
      internalApiUrl: process.env.INTERNAL_API_URL,
      siteUrl: siteConfig.url,
    }),
  onAuthLost: emitAuthLost,
});

export { ApiRequestError, isApiRequestError } from "./errors";
export type { ApiSuccess, CursorMeta, Page } from "./types";
