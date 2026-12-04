import Link from "next/link";
import { fetchBlogPosts } from "../api";
import { blogCopy as t } from "../copy";
import type { BlogPostSummary } from "../types";
import { BlogCard } from "./blog-card";

/** بخش «تازه‌ترین مقاله‌ها»؛ بدون مقاله چیزی نشان نمی‌دهد. بدون وابستگی به سرور، برای تست جداست. */
export function LatestPostsView({ posts }: { posts: readonly BlogPostSummary[] }) {
  if (posts.length === 0) return null;
  return (
    <section id="blog" className="mx-auto w-full max-w-300 px-4 py-6 lg:px-8 lg:py-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-medium lg:text-[28px]">{t.latestTitle}</h2>
        <Link href="/blog" className="text-brand text-sm">
          {t.viewAll}
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id} className="min-w-0">
            <BlogCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * سه مقاله‌ی آخر برای صفحه‌ی اصلی. اگر درخواست خطا بدهد چیزی نشان داده نمی‌شود.
 * باید داخل <Suspense> باشد (داده‌ی سرور می‌گیرد).
 */
export async function LatestPosts() {
  const page = await fetchBlogPosts({ pageSize: 3 }).catch(() => null);
  return <LatestPostsView posts={page?.items ?? []} />;
}
