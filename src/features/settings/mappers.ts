import type { SettingsDto } from "./dto";
import type { SiteSettings } from "./types";

/** فقط آدرس http(s) پذیرفته می‌شود؛ متن جایگزین خالی null است. */
export function toSiteSettings(dto: SettingsDto): SiteSettings {
  const url = dto.hero?.imageUrl?.trim() ?? "";
  return {
    hero: {
      imageUrl: /^https?:\/\//i.test(url) ? url : null,
      altText: dto.hero?.altText?.trim() || null,
    },
  };
}
