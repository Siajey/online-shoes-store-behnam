import { fromTehranInput } from "./time";
import type { PostInput } from "./types";

export const MAX_TITLE = 200;
export const MAX_SLUG = 120;
export const MAX_CONTENT = 200_000;
const MAX_TAGS = 10;
const MAX_TAG = 30;
const MAX_KEYWORDS = 15;
const MAX_KEYWORD = 40;
const MAX_META_TITLE = 70;
const MAX_META_DESC = 300;

const SLUG = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u;

export type PostErrorKey =
  | "title"
  | "slug"
  | "tags"
  | "keywords"
  | "metaTitle"
  | "metaDescription"
  | "content"
  | "publishAt";
export type PostErrors = Partial<
  Record<PostErrorKey, "required" | "tooLong" | "slug" | "tags" | "keywords" | "content" | "date">
>;

/** ویرگول لاتین و فارسی؛ خالی و تکراری حذف می‌شود. */
export function splitList(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/[,،\n]/)
        .map((s) => s.trim().replace(/\s+/g, " "))
        .filter(Boolean),
    ),
  ];
}

export type PostFields = {
  title: string;
  slug: string;
  tags: string[];
  keywords: string[];
  metaTitle: string;
  metaDescription: string;
};

export type PostValidation =
  { ok: true; value: PostFields; publishAt: string | null } | { ok: false; errors: PostErrors };

export function validatePost(
  input: PostInput,
  markdown: string,
  publishAtLocal: string,
): PostValidation {
  const errors: PostErrors = {};
  const title = input.title.trim().replace(/\s+/g, " ");
  const slug = input.slug.trim();
  const tags = splitList(input.tags);
  const keywords = splitList(input.keywords);
  const metaTitle = input.metaTitle.trim();
  const metaDescription = input.metaDescription.trim();

  if (!title) errors.title = "required";
  else if (title.length > MAX_TITLE) errors.title = "tooLong";
  if (slug && (slug.length > MAX_SLUG || !SLUG.test(slug))) errors.slug = "slug";
  if (tags.length > MAX_TAGS || tags.some((x) => x.length > MAX_TAG)) errors.tags = "tags";
  if (keywords.length > MAX_KEYWORDS || keywords.some((x) => x.length > MAX_KEYWORD))
    errors.keywords = "keywords";
  if (metaTitle.length > MAX_META_TITLE) errors.metaTitle = "tooLong";
  if (metaDescription.length > MAX_META_DESC) errors.metaDescription = "tooLong";
  if (markdown.length > MAX_CONTENT) errors.content = "content";

  let publishAt: string | null = null;
  if (publishAtLocal) {
    publishAt = fromTehranInput(publishAtLocal);
    if (!publishAt) errors.publishAt = "date";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: { title, slug, tags, keywords, metaTitle, metaDescription },
    publishAt,
  };
}
