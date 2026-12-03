import type { AdminStoryDto } from "./dto";
import type { AdminStory, StoryStatus } from "./types";
import { STORY_STATUSES } from "./types";

const toStatus = (s: string): StoryStatus =>
  (STORY_STATUSES as readonly string[]).includes(s) ? (s as StoryStatus) : "hidden";

export const toAdminStory = (d: AdminStoryDto): AdminStory => ({
  id: d.id,
  title: d.title ?? null,
  caption: d.caption ?? null,
  imageUrl: d.imageUrl,
  ctaLabel: d.ctaLabel ?? null,
  ctaHref: d.ctaHref ?? null,
  startsAt: d.startsAt,
  expiresAt: d.expiresAt,
  status: toStatus(d.status),
  isActive: d.isActive,
  position: d.position ?? 0,
  views: d.views ?? 0,
  likes: d.likes ?? 0,
});
