import { fetchStories } from "../api";
import { StoryBar } from "./story-bar";

/**
 * نوار استوری صفحه‌ی اصلی. اگر درخواست خطا بدهد یا استوری‌ای نباشد، چیزی نشان داده نمی‌شود.
 * باید داخل <Suspense> باشد (داده‌ی سرور می‌گیرد).
 */
export async function StorySection() {
  const stories = await fetchStories().catch(() => []);
  if (stories.length === 0) return null;
  return <StoryBar stories={stories} />;
}
