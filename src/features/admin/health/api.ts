import { api } from "@/lib/api";
import type { HealthReport } from "./types";

/**
 * گزارش سلامت سیستم. با refresh=true کش پروب‌ها دور زده می‌شود (فقط برای دکمه‌ی «بررسی دوباره»).
 * پارامتر خالی توسط buildQuery حذف می‌شود، پس برای حالت عادی چیزی به آدرس اضافه نمی‌شود.
 */
export async function fetchHealth(refresh: boolean, signal?: AbortSignal): Promise<HealthReport> {
  const res = await api.get<HealthReport>("/admin/health", {
    query: { refresh: refresh ? "true" : undefined },
    signal,
  });
  return res.data;
}
