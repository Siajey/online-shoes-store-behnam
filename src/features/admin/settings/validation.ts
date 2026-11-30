import { isSafeHref } from "@/features/settings/href";
import type { HeroSlideAdmin, SlideDraft, SlideWrite, TextField } from "./types";

export const HERO_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const HERO_MAX_BYTES = 5 * 1024 * 1024;
export const HERO_MIN_SLIDES = 3;
export const HERO_MAX_SLIDES = 10;

/** سقف طول هر فیلد (docs: settings-hero-v2.md). */
export const HERO_LIMITS: Record<TextField, number> = {
  title: 100,
  subtitle: 200,
  altText: 200,
  ctaLabel: 40,
  ctaHref: 500,
};

export type HeroFileError = "type" | "size" | "empty";

/** نوع (jpg، png، webp) و حجم (۱ بایت تا ۵ مگابایت) پیش از درخواست بررسی می‌شود. */
export function validateHeroFile(file: { type: string; size: number }): HeroFileError | null {
  if (!(HERO_IMAGE_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size <= 0) return "empty";
  if (file.size > HERO_MAX_BYTES) return "size";
  return null;
}

export type SlideErrorCode = "required" | "tooLong" | "href" | "ctaPair";
export type SlideField = TextField | "image";
export type SlideErrors = Partial<Record<SlideField, SlideErrorCode>>;

/** خطاهای یک اسلاید؛ متن و مقصد دکمه یا هر دو پر باشند یا هر دو خالی. */
export function validateSlide(d: SlideDraft): SlideErrors {
  const errors: SlideErrors = {};
  if (!d.file && !d.imageKey) errors.image = "required";
  const title = d.title.trim();
  if (!title) errors.title = "required";
  for (const f of Object.keys(HERO_LIMITS) as TextField[]) {
    if (d[f].trim().length > HERO_LIMITS[f]) errors[f] = "tooLong";
  }
  const label = d.ctaLabel.trim();
  const href = d.ctaHref.trim();
  if (label && !href) errors.ctaHref ??= "ctaPair";
  if (href && !label) errors.ctaLabel ??= "ctaPair";
  if (href && !errors.ctaHref && !isSafeHref(href)) errors.ctaHref = "href";
  return errors;
}

export type SlidesValidation = {
  ok: boolean;
  /** خطای تعداد (کمتر از ۳ یا بیشتر از ۱۰) */
  count: "min" | "max" | null;
  slides: SlideErrors[];
};

export function validateSlides(drafts: readonly SlideDraft[]): SlidesValidation {
  const slides = drafts.map(validateSlide);
  const count =
    drafts.length < HERO_MIN_SLIDES ? "min" : drafts.length > HERO_MAX_SLIDES ? "max" : null;
  const ok = count === null && slides.every((e) => Object.keys(e).length === 0);
  return { ok, count, slides };
}

const nullable = (v: string) => v.trim() || null;

/** بدنه‌ی اسلاید برای سرور؛ متن خالی null می‌شود. imageKey باید بعد از آپلود پر باشد. */
export function toWrite(d: SlideDraft): SlideWrite {
  return {
    ...(d.id ? { id: d.id } : {}),
    imageKey: d.imageKey ?? "",
    altText: nullable(d.altText),
    title: d.title.trim(),
    subtitle: nullable(d.subtitle),
    ctaLabel: nullable(d.ctaLabel),
    ctaHref: nullable(d.ctaHref),
  };
}

export const buildPayload = (drafts: readonly SlideDraft[]): SlideWrite[] => drafts.map(toWrite);

export function toDraft(s: HeroSlideAdmin): SlideDraft {
  return {
    uid: s.id,
    id: s.id,
    imageKey: s.imageKey,
    imageUrl: s.imageUrl,
    file: null,
    previewUrl: null,
    altText: s.altText ?? "",
    title: s.title,
    subtitle: s.subtitle ?? "",
    ctaLabel: s.ctaLabel ?? "",
    ctaHref: s.ctaHref ?? "",
  };
}

export const emptyDraft = (uid: string): SlideDraft => ({
  uid,
  imageKey: null,
  imageUrl: null,
  file: null,
  previewUrl: null,
  altText: "",
  title: "",
  subtitle: "",
  ctaLabel: "",
  ctaHref: "",
});

/** آیا پیش‌نویس با نسخه‌ی ذخیره‌شده فرق دارد؟ (فایل جدید، ترتیب، تعداد یا متن) */
export function draftsChanged(
  saved: readonly HeroSlideAdmin[],
  drafts: readonly SlideDraft[],
): boolean {
  if (saved.length !== drafts.length || drafts.some((d) => d.file)) return true;
  const a = JSON.stringify(buildPayload(saved.map(toDraft)));
  return a !== JSON.stringify(buildPayload(drafts));
}

/** جابه‌جایی یک اسلاید به بالا (delta=-1) یا پایین (delta=1)؛ خارج از محدوده بدون تغییر. */
export function moveItem<T>(list: readonly T[], index: number, delta: number): T[] {
  const to = index + delta;
  if (index < 0 || index >= list.length || to < 0 || to >= list.length) return [...list];
  const next = [...list];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}
