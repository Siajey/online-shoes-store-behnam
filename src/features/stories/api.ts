import { api } from "@/lib/api";
import type { MyStoryStateDto, StoriesDto } from "./dto";
import { toMyState, toStory } from "./mappers";
import type { MyStoryState, Story } from "./types";

/** فهرست عمومی استوری‌های قابل‌نمایش (مشترک بین همه؛ بک‌اند ۳۰ ثانیه کش می‌کند). */
export async function fetchStories(signal?: AbortSignal): Promise<Story[]> {
  const { data } = await api.get<StoriesDto>("/stories", { signal });
  return (data?.stories ?? []).map(toStory);
}

/** دیده‌شده‌ها و لایک‌های کاربر؛ فقط برای کاربر واردشده. */
export async function fetchMyStoryState(signal?: AbortSignal): Promise<MyStoryState> {
  const { data } = await api.get<MyStoryStateDto>("/stories/me", { signal });
  return toMyState(data);
}

export async function markStorySeen(id: string): Promise<void> {
  await api.post(`/stories/${encodeURIComponent(id)}/view`);
}

export async function likeStory(id: string): Promise<void> {
  await api.put(`/stories/${encodeURIComponent(id)}/like`);
}

export async function unlikeStory(id: string): Promise<void> {
  await api.delete(`/stories/${encodeURIComponent(id)}/like`);
}
