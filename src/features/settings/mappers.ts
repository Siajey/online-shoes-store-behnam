import type { SettingsDto, SlideDto } from "./dto";
import { isSafeHref } from "./href";
import type { HeroSlideSetting, SiteSettings } from "./types";

const text = (v: string | null | undefined) => v?.trim() || null;

function toSlide(dto: SlideDto): HeroSlideSetting | null {
  const imageUrl = dto.imageUrl?.trim() ?? "";
  const title = text(dto.title);
  if (!/^https?:\/\//i.test(imageUrl) || !title) return null;
  const label = text(dto.ctaLabel);
  const href = text(dto.ctaHref);
  const cta = label && href && isSafeHref(href);
  return {
    id: dto.id,
    imageUrl,
    altText: text(dto.altText),
    title,
    subtitle: text(dto.subtitle),
    ctaLabel: cta ? label : null,
    ctaHref: cta ? href : null,
  };
}

/** اسلاید بدون تصویر http(s) یا بدون عنوان نادیده گرفته می‌شود؛ دکمه فقط وقتی کامل و امن باشد می‌ماند. */
export function toSiteSettings(dto: SettingsDto): SiteSettings {
  const slides = (dto.hero?.slides ?? []).flatMap((s) => toSlide(s) ?? []);
  return { hero: { slides } };
}
