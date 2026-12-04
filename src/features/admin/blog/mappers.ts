import type { AdminPostDto, AdminPostSummaryDto } from "./dto";
import type { AdminPost, AdminPostSummary, PostStatus } from "./types";

const toStatus = (s: string): PostStatus => (s === "published" ? "published" : "draft");

export const toAdminSummary = (d: AdminPostSummaryDto): AdminPostSummary => {
  const status = toStatus(d.status);
  const at = d.publishedAt ? Date.parse(d.publishedAt) : NaN;
  return {
    id: d.id,
    title: d.title,
    slug: d.slug,
    excerpt: d.excerpt ?? "",
    readingMinutes: d.readingMinutes ?? 1,
    coverImageUrl: d.coverImageUrl ?? null,
    tags: d.tags ?? [],
    status,
    scheduled: status === "published" && !Number.isNaN(at) && at > Date.now(),
    publishedAt: d.publishedAt ?? null,
    updatedAt: d.updatedAt,
  };
};

export const toAdminPost = (d: AdminPostDto): AdminPost => ({
  ...toAdminSummary(d),
  contentMarkdown: d.contentMarkdown ?? "",
  coverImageKey: d.coverImageKey ?? null,
  keywords: d.keywords ?? [],
  metaTitle: d.metaTitle ?? "",
  metaDescription: d.metaDescription ?? "",
});
