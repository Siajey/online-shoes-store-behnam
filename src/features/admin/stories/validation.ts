import { toEnglishDigits } from "@/lib/format";
import { MAX_HREF, isSafeHref } from "@/features/stories/href";
import { fromTehranInput } from "./time";
import type { StoryInput } from "./types";

export const MAX_TITLE = 40;
export const MAX_CAPTION = 200;
export const MAX_CTA_LABEL = 40;
export const MAX_POSITION = 9999;
const MAX_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export type FieldError = "tooLong" | "cta" | "href" | "position" | "date" | "schedule";
export type StoryErrors = Partial<
  Record<
    | "title"
    | "caption"
    | "ctaLabel"
    | "ctaHref"
    | "position"
    | "startsAt"
    | "expiresAt"
    | "schedule",
    FieldError
  >
>;

/** فیلدهای خالی در ساخت حذف می‌شوند (پیش‌فرض بک‌اند)؛ در ویرایش null می‌شوند (پاک‌کردن). */
export type StoryPayload = {
  title?: string | null;
  caption?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  startsAt?: string;
  expiresAt?: string;
  isActive: boolean;
  position: number;
};

export type Validation = { ok: true; value: StoryPayload } | { ok: false; errors: StoryErrors };

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

export function validateStory(raw: StoryInput, mode: "create" | "edit"): Validation {
  const errors: StoryErrors = {};
  const title = clean(raw.title);
  const caption = raw.caption.trim();
  const ctaLabel = clean(raw.ctaLabel);
  const ctaHref = raw.ctaHref.trim();

  if (title.length > MAX_TITLE) errors.title = "tooLong";
  if (caption.length > MAX_CAPTION) errors.caption = "tooLong";
  if (ctaLabel.length > MAX_CTA_LABEL) errors.ctaLabel = "tooLong";
  if (ctaHref.length > MAX_HREF) errors.ctaHref = "tooLong";
  else if (ctaHref && !isSafeHref(ctaHref)) errors.ctaHref = "href";
  if (!errors.ctaLabel && !errors.ctaHref && Boolean(ctaLabel) !== Boolean(ctaHref)) {
    errors[ctaLabel ? "ctaHref" : "ctaLabel"] = "cta";
  }

  const posText = toEnglishDigits(raw.position).trim();
  let position = 0;
  if (posText !== "") {
    position = /^\d+$/.test(posText) ? Number(posText) : -1;
    if (position < 0 || position > MAX_POSITION) errors.position = "position";
  }

  let startsAt: string | undefined;
  let expiresAt: string | undefined;
  if (raw.startsAt) {
    startsAt = fromTehranInput(raw.startsAt) ?? undefined;
    if (!startsAt) errors.startsAt = "date";
  }
  if (raw.expiresAt) {
    expiresAt = fromTehranInput(raw.expiresAt) ?? undefined;
    if (!expiresAt) errors.expiresAt = "date";
  }
  if (startsAt && expiresAt) {
    const span = Date.parse(expiresAt) - Date.parse(startsAt);
    if (span <= 0 || span > MAX_DURATION_MS) errors.schedule = "schedule";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const optional = (value: string) => (value !== "" ? value : mode === "edit" ? null : undefined);
  const value: StoryPayload = {
    isActive: raw.isActive,
    position,
    ...(optional(title) !== undefined ? { title: optional(title) } : {}),
    ...(optional(caption) !== undefined ? { caption: optional(caption) } : {}),
    ...(optional(ctaLabel) !== undefined ? { ctaLabel: optional(ctaLabel) } : {}),
    ...(optional(ctaHref) !== undefined ? { ctaHref: optional(ctaHref) } : {}),
    ...(startsAt ? { startsAt } : {}),
    ...(expiresAt ? { expiresAt } : {}),
  };
  return { ok: true, value };
}
