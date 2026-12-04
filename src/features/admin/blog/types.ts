export type PostStatus = "draft" | "published";
export const POST_STATUSES: readonly PostStatus[] = ["draft", "published"];

export type AdminPostSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  readingMinutes: number;
  coverImageUrl: string | null;
  tags: string[];
  status: PostStatus;
  /** منتشرشده ولی تاریخ انتشارش هنوز نرسیده */
  scheduled: boolean;
  publishedAt: string | null;
  updatedAt: string;
};

export type AdminPost = AdminPostSummary & {
  contentMarkdown: string;
  coverImageKey: string | null;
  keywords: string[];
  metaTitle: string;
  metaDescription: string;
};

/** مقدارهای فرم (متن خام). برچسب‌ها و کلمات کلیدی با ویرگول جدا می‌شوند. */
export type PostInput = {
  title: string;
  slug: string;
  tags: string;
  keywords: string;
  metaTitle: string;
  metaDescription: string;
};

export const EMPTY_POST_INPUT: PostInput = {
  title: "",
  slug: "",
  tags: "",
  keywords: "",
  metaTitle: "",
  metaDescription: "",
};
