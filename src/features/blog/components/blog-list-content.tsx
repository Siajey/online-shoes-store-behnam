import { fetchBlogPosts, fetchBlogTags } from "../api";
import { parseBlogFilters, type RawSearchParams } from "../params";
import { BlogListView } from "./blog-list-view";

/** باید داخل <Suspense> باشد (searchParams و داده‌ی سرور). */
export async function BlogListContent({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const filters = parseBlogFilters(await searchParams);
  const [page, tags] = await Promise.all([
    fetchBlogPosts(filters).catch(() => null),
    fetchBlogTags().catch(() => []),
  ]);
  return (
    <BlogListView
      filters={filters}
      tags={tags}
      posts={page?.items ?? []}
      nextCursor={page?.nextCursor ?? null}
      failed={page === null}
    />
  );
}
