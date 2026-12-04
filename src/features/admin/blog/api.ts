import { api, type Page } from "@/lib/api";
import { putToStorage, type UploadTargetDto } from "@/features/admin/products/gallery/gallery-api";
import type { AdminPostDto, AdminPostsPageDto, PreviewDto } from "./dto";
import { toAdminPost, toAdminSummary } from "./mappers";
import type { AdminPost, AdminPostSummary, PostStatus } from "./types";

/** همه‌ی endpointهای /admin (حتی خواندن) CSRF می‌خواهند. */
const csrf = { csrf: true } as const;
const enc = encodeURIComponent;

export type PostListParams = {
  status?: PostStatus | "";
  q?: string;
  tag?: string;
  nextCursor?: string;
  pageSize?: number;
};

export async function fetchAdminPosts(
  params: PostListParams = {},
  signal?: AbortSignal,
): Promise<Page<AdminPostSummary>> {
  const { data } = await api.get<AdminPostsPageDto>("/admin/blog/posts", {
    ...csrf,
    query: {
      status: params.status || undefined,
      q: params.q || undefined,
      tag: params.tag || undefined,
      nextCursor: params.nextCursor,
      pageSize: params.pageSize,
    },
    signal,
  });
  return { items: data.items.map(toAdminSummary), nextCursor: data.nextCursor ?? null };
}

export async function fetchAdminPost(id: string, signal?: AbortSignal): Promise<AdminPost> {
  const { data } = await api.get<AdminPostDto>(`/admin/blog/posts/${enc(id)}`, { ...csrf, signal });
  return toAdminPost(data);
}

/** فقط فیلدهای ارسالی عوض می‌شوند؛ null کاور و فیلدهای سئو را پاک می‌کند. */
export type PostWrite = {
  title?: string;
  slug?: string;
  contentMarkdown?: string;
  coverImageKey?: string | null;
  tags?: string[];
  keywords?: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
};

export async function createPost(body: PostWrite & { title: string }): Promise<AdminPost> {
  const { data } = await api.post<AdminPostDto>("/admin/blog/posts", { ...csrf, body });
  return toAdminPost(data);
}

export async function updatePost(id: string, body: PostWrite): Promise<AdminPost> {
  const { data } = await api.patch<AdminPostDto>(`/admin/blog/posts/${enc(id)}`, { ...csrf, body });
  return toAdminPost(data);
}

/** بدون publishedAt = همین حالا؛ تاریخ آینده = زمان‌بندی. */
export async function publishPost(id: string, publishedAt?: string): Promise<AdminPost> {
  const { data } = await api.post<AdminPostDto>(`/admin/blog/posts/${enc(id)}/publish`, {
    ...csrf,
    body: publishedAt ? { publishedAt } : undefined,
  });
  return toAdminPost(data);
}

export async function unpublishPost(id: string): Promise<AdminPost> {
  const { data } = await api.post<AdminPostDto>(`/admin/blog/posts/${enc(id)}/unpublish`, csrf);
  return toAdminPost(data);
}

export async function deletePost(id: string): Promise<void> {
  await api.delete(`/admin/blog/posts/${enc(id)}`, csrf);
}

/** HTML ساخته‌شده و پاک‌سازی‌شده توسط بک‌اند؛ چیزی ذخیره نمی‌شود. */
export async function previewMarkdown(
  contentMarkdown: string,
  signal?: AbortSignal,
): Promise<string> {
  const { data } = await api.post<PreviewDto>("/admin/blog/preview", {
    ...csrf,
    body: { contentMarkdown },
    signal,
  });
  return data.html ?? "";
}

/** آپلود مستقیم به استوریج با همان شکل کامل پاسخ (uploadUrl, method, fields, headers). */
export async function uploadBlogImage(file: File): Promise<{ key: string; publicUrl: string }> {
  const { data: target } = await api.post<UploadTargetDto>("/admin/blog/images/upload-url", {
    ...csrf,
    body: { contentType: file.type, sizeBytes: file.size },
  });
  await putToStorage(target, file);
  return { key: target.key, publicUrl: target.publicUrl };
}
