export type StoryStatus = "active" | "scheduled" | "expired" | "hidden";
export const STORY_STATUSES: readonly StoryStatus[] = ["active", "scheduled", "expired", "hidden"];

export type AdminStory = {
  id: string;
  title: string | null;
  caption: string | null;
  imageUrl: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  startsAt: string;
  expiresAt: string;
  status: StoryStatus;
  isActive: boolean;
  position: number;
  views: number;
  likes: number;
};

export type StoryViewer = { userId: string; viewedAt: string; liked: boolean };

/** مقدارهای فرم؛ زمان‌ها به‌وقت تهران و با فرمت datetime-local. */
export type StoryInput = {
  title: string;
  caption: string;
  ctaLabel: string;
  ctaHref: string;
  startsAt: string;
  expiresAt: string;
  position: string;
  isActive: boolean;
};

export const EMPTY_STORY_INPUT: StoryInput = {
  title: "",
  caption: "",
  ctaLabel: "",
  ctaHref: "",
  startsAt: "",
  expiresAt: "",
  position: "",
  isActive: true,
};
