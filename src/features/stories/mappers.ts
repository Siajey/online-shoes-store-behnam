import type { MyStoryStateDto, StoryDto } from "./dto";
import { isSafeHref } from "./href";
import type { MyStoryState, Story } from "./types";

export const toStory = (d: StoryDto): Story => ({
  id: d.id,
  title: d.title ?? null,
  caption: d.caption ?? null,
  imageUrl: d.imageUrl,
  // دکمه‌ی فراخوان فقط وقتی کامل و امن باشد نشان داده می‌شود.
  ctaLabel: d.ctaLabel && d.ctaHref && isSafeHref(d.ctaHref) ? d.ctaLabel : null,
  ctaHref: d.ctaLabel && d.ctaHref && isSafeHref(d.ctaHref) ? d.ctaHref : null,
  startsAt: d.startsAt,
  expiresAt: d.expiresAt,
});

export const toMyState = (d: MyStoryStateDto | null | undefined): MyStoryState => ({
  seenIds: d?.seenIds ?? [],
  likedIds: d?.likedIds ?? [],
});
