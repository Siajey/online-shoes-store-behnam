export type AdminStoryDto = {
  id: string;
  title: string | null;
  caption: string | null;
  imageUrl: string;
  imageKey: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  startsAt: string;
  expiresAt: string;
  status: string;
  isActive: boolean;
  position: number;
  views?: number;
  likes?: number;
};

export type AdminStoriesPageDto = { items: AdminStoryDto[]; nextCursor?: string | null };

export type ViewerDto = { userId: string; viewedAt: string; liked: boolean };
export type ViewersPageDto = { items: ViewerDto[]; nextCursor?: string | null };

/** پاسخ POST /admin/stories/images/upload-url (سند: url؛ بقیه‌ی پروژه: uploadUrl؛ هر دو پذیرفته می‌شود). */
export type StoryUploadDto = {
  key: string;
  url?: string;
  uploadUrl?: string;
  method?: "POST" | "PUT";
  fields?: Record<string, string>;
  headers?: Record<string, string>;
  expiresInSeconds: number;
  publicUrl: string;
};
