export type BlogPostSummaryDto = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  readingMinutes: number;
  coverImageUrl: string | null;
  tags: string[];
  publishedAt: string;
};

export type BlogPostsPageDto = { items: BlogPostSummaryDto[]; nextCursor?: string | null };

export type BlogPostDto = BlogPostSummaryDto & {
  contentHtml: string;
  updatedAt: string;
  seo?: {
    title?: string | null;
    description?: string | null;
    keywords?: string[] | null;
    image?: string | null;
  } | null;
};

export type BlogTagsDto = { tags: { tag: string; count: number }[] };
export type BlogSitemapDto = { items: { slug: string; updatedAt: string }[] };
