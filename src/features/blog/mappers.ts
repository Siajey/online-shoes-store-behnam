import type { BlogPostDto, BlogPostSummaryDto } from "./dto";
import type { BlogPost, BlogPostSummary } from "./types";

export const toSummary = (d: BlogPostSummaryDto): BlogPostSummary => ({
  id: d.id,
  title: d.title,
  slug: d.slug,
  excerpt: d.excerpt ?? "",
  readingMinutes: d.readingMinutes ?? 1,
  coverImageUrl: d.coverImageUrl ?? null,
  tags: d.tags ?? [],
  publishedAt: d.publishedAt,
});

export const toPost = (d: BlogPostDto): BlogPost => ({
  ...toSummary(d),
  contentHtml: d.contentHtml ?? "",
  updatedAt: d.updatedAt ?? d.publishedAt,
  seo: {
    title: d.seo?.title ?? null,
    description: d.seo?.description ?? null,
    keywords: d.seo?.keywords ?? [],
    image: d.seo?.image ?? null,
  },
});
