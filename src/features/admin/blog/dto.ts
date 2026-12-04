export type AdminPostSummaryDto = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  readingMinutes: number;
  coverImageUrl: string | null;
  tags: string[];
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminPostsPageDto = { items: AdminPostSummaryDto[]; nextCursor?: string | null };

export type AdminPostDto = AdminPostSummaryDto & {
  contentMarkdown: string;
  contentHtml?: string;
  coverImageKey: string | null;
  keywords: string[];
  metaTitle: string | null;
  metaDescription: string | null;
};

export type PreviewDto = { html: string };
