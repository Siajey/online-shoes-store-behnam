"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fetchBlogPosts } from "../api";
import { blogCopy as t } from "../copy";
import type { BlogFilters } from "../params";
import type { BlogPostSummary } from "../types";
import { BlogCard } from "./blog-card";

/** شبکه‌ی مقاله‌ها؛ صفحه‌ی بعد با nextCursor گرفته و به انتهای فهرست اضافه می‌شود. */
export function BlogLoadMore({
  initial,
  initialCursor,
  filters,
}: {
  initial: readonly BlogPostSummary[];
  initialCursor: string | null;
  filters: BlogFilters;
}) {
  const [posts, setPosts] = useState<readonly BlogPostSummary[]>(initial);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function more() {
    if (!cursor) return;
    setLoading(true);
    setFailed(false);
    try {
      const page = await fetchBlogPosts({ ...filters, nextCursor: cursor });
      setPosts((p) => {
        const known = new Set(p.map((x) => x.id));
        return [...p, ...page.items.filter((x) => !known.has(x.id))];
      });
      setCursor(page.nextCursor);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id} className="min-w-0">
            <BlogCard post={post} />
          </li>
        ))}
      </ul>
      {failed && (
        <p role="alert" className="text-danger text-center text-sm">
          {t.loadMoreError}
        </p>
      )}
      {cursor && (
        <div className="flex justify-center">
          <Button variant="secondary" loading={loading} onClick={() => void more()}>
            {t.loadMore}
          </Button>
        </div>
      )}
    </>
  );
}
