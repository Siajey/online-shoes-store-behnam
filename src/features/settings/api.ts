import { api } from "@/lib/api";
import type { SettingsDto } from "./dto";
import { toSiteSettings } from "./mappers";
import type { SiteSettings } from "./types";

/** تنظیمات عمومی سایت (بدون ورود). سرور آن را یک دقیقه کش‌پذیر می‌داند. */
export async function fetchSiteSettings(signal?: AbortSignal): Promise<SiteSettings> {
  const { data } = await api.get<SettingsDto>("/settings", { signal });
  return toSiteSettings(data);
}
