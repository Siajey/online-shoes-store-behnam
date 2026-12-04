import Image from "next/image";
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
        className="focus-visible:outline-brand flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="bg-surface-2 relative aspect-video w-full">
          {post.coverImageUrl && (
            <Image
              src={post.coverImageUrl}
              alt=""
              fill
              unoptimized
              sizes="(min-width: 960px) 380px, 100vw"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <h2 className="text-lg leading-8 font-medium">{post.title}</h2>
          {post.excerpt && (
            <p className="text-fg-secondary line-clamp-3 text-sm leading-7">{post.excerpt}</p>
          )}
          <p className="text-fg-muted mt-auto flex flex-wrap gap-x-3 pt-2 text-xs">
            <span>{formatBlogDate(post.publishedAt)}</span>
            <span>{t.readingTime(toPersianDigits(post.readingMinutes))}</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
