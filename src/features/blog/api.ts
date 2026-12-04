import { api, type Page } from "@/lib/api";
import { isApiRequestError } from "@/lib/api/errors";
import type { BlogPostDto, BlogPostsPageDto, BlogSitemapDto, BlogTagsDto } from "./dto";
import { toPost, toSummary } from "./mappers";
import type { BlogPost, BlogPostSummary, BlogTag } from "./types";

export const BLOG_PAGE_SIZE = 12;

export type BlogListParams = { nextCursor?: string; tag?: string; q?: string; pageSize?: number };

/** فهرست مقاله‌های منتشرشده (عمومی و کش‌پذیر). */
export async function fetchBlogPosts(
  params: BlogListParams = {},
  signal?: AbortSignal,
): Promise<Page<BlogPostSummary>> {
  const { data } = await api.get<BlogPostsPageDto>("/blog/posts", {
    query: {
      pageSize: params.pageSize ?? BLOG_PAGE_SIZE,
      nextCursor: params.nextCursor,
      tag: params.tag,
      q: params.q,
    },
    signal,
  });
  return { items: data.items.map(toSummary), nextCursor: data.nextCursor ?? null };
}

/** یک مقاله با slug؛ اگر نبود (۴۰۴) null. */
export async function fetchBlogPost(slug: string, signal?: AbortSignal): Promise<BlogPost | null> {
  try {
    const { data } = await api.get<BlogPostDto>(`/blog/posts/${encodeURIComponent(slug)}`, {
      signal,
    });
    return toPost(data);
  } catch (error) {
    if (isApiRequestError(error) && error.status === 404) return null;
    throw error;
  }
}

export async function fetchBlogTags(signal?: AbortSignal): Promise<BlogTag[]> {
  const { data } = await api.get<BlogTagsDto>("/blog/tags", { signal });
  return data.tags ?? [];
}

export async function fetchBlogSitemap(signal?: AbortSignal) {
  const { data } = await api.get<BlogSitemapDto>("/blog/sitemap", { signal });
  return data.items ?? [];
}
