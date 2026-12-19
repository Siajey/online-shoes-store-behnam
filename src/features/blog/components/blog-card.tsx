import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { glass } from "@/lib/glass";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { blogCopy as t } from "../copy";
import { formatBlogDate } from "../date";
import type { BlogPostSummary } from "../types";

/** کارت یک مقاله در فهرست. کل کارت لینک است. */
export function BlogCard({ post }: { post: BlogPostSummary }) {
  return (
    <article className={cn("rounded-card flex flex-col overflow-hidden", glass)}>
      <Link
        href={`/blog/${encodeURIComponent(post.slug)}`}
        className="focus-visible:outline-brand flex h-full flex-row focus-visible:outline-2 focus-visible:outline-offset-2 sm:flex-col"
      >
        <div className="bg-surface-2 relative aspect-square w-28 flex-none sm:aspect-video sm:w-full">
          {post.coverImageUrl && (
            <SmartImage
              src={post.coverImageUrl}
              alt=""
              unoptimized
              sizes="(min-width: 640px) 380px, 112px"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
          <h2 className="line-clamp-2 text-base leading-7 font-medium sm:text-lg sm:leading-8">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="text-fg-secondary line-clamp-2 text-sm leading-7 max-sm:hidden sm:line-clamp-3">
              {post.excerpt}
            </p>
          )}
          <p className="text-fg-muted mt-auto flex flex-wrap gap-x-3 pt-1 text-xs sm:pt-2">
            <span>{formatBlogDate(post.publishedAt)}</span>
            <span>{t.readingTime(toPersianDigits(post.readingMinutes))}</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
