import { api, type Page } from "@/lib/api";
import { putToStorage, type UploadTargetDto } from "@/features/admin/products/gallery/gallery-api";
import type { AdminStoriesPageDto, AdminStoryDto, StoryUploadDto, ViewersPageDto } from "./dto";
import { toAdminStory } from "./mappers";
import type { AdminStory, StoryStatus, StoryViewer } from "./types";
import type { StoryPayload } from "./validation";

/** همه‌ی endpointهای /admin (حتی خواندن) CSRF می‌خواهند. */
const csrf = { csrf: true } as const;

export type StoryListParams = { status?: StoryStatus | ""; nextCursor?: string; pageSize?: number };

export async function fetchAdminStories(
  params: StoryListParams = {},
  signal?: AbortSignal,
): Promise<Page<AdminStory>> {
  const { data } = await api.get<AdminStoriesPageDto>("/admin/stories", {
    ...csrf,
    query: {
      status: params.status || undefined,
      nextCursor: params.nextCursor,
      pageSize: params.pageSize,
    },
    signal,
  });
  return { items: data.items.map(toAdminStory), nextCursor: data.nextCursor ?? null };
}

export async function fetchStoryViewers(
  id: string,
  params: { nextCursor?: string; pageSize?: number } = {},
  signal?: AbortSignal,
): Promise<Page<StoryViewer>> {
  const { data } = await api.get<ViewersPageDto>(
    `/admin/stories/${encodeURIComponent(id)}/viewers`,
    {
      ...csrf,
      query: { nextCursor: params.nextCursor, pageSize: params.pageSize },
      signal,
    },
  );
  return { items: data.items, nextCursor: data.nextCursor ?? null };
}

/** آپلود مستقیم به استوریج و برگرداندن key. استوری را ذخیره نمی‌کند. */
export async function uploadStoryImage(file: File): Promise<string> {
  const { data: target } = await api.post<StoryUploadDto>("/admin/stories/images/upload-url", {
    ...csrf,
    body: { contentType: file.type, sizeBytes: file.size },
  });
  const adapted: UploadTargetDto = {
    key: target.key,
    uploadUrl: target.uploadUrl ?? target.url ?? "",
    method: target.method ?? (target.fields ? "POST" : "PUT"),
    fields: target.fields,
    headers: target.headers,
    expiresInSeconds: target.expiresInSeconds,
    publicUrl: target.publicUrl,
  };
  await putToStorage(adapted, file);
  return target.key;
}

export async function createStory(input: StoryPayload & { imageKey: string }): Promise<AdminStory> {
  const { data } = await api.post<AdminStoryDto>("/admin/stories", { ...csrf, body: input });
  return toAdminStory(data);
}

/** تصویر قابل تغییر نیست؛ فقط فیلدهای ارسالی عوض می‌شوند. */
export async function updateStory(id: string, patch: Partial<StoryPayload>): Promise<AdminStory> {
  const { data } = await api.patch<AdminStoryDto>(`/admin/stories/${encodeURIComponent(id)}`, {
    ...csrf,
    body: patch,
  });
  return toAdminStory(data);
}

export async function deleteStory(id: string): Promise<void> {
  await api.delete(`/admin/stories/${encodeURIComponent(id)}`, csrf);
}
