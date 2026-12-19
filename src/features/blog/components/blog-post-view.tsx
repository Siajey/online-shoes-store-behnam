import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { blogCopy as t } from "../copy";
import { formatBlogDate } from "../date";
import { blogHref } from "../params";
import type { BlogPost } from "../types";
import "../blog-content.css";

/** صفحه‌ی خواندن یک مقاله. contentHtml را بک‌اند پاک‌سازی کرده است. */
export function BlogPostView({ post }: { post: BlogPost }) {
  const updated = post.updatedAt !== post.publishedAt ? formatBlogDate(post.updatedAt) : "";
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link href="/blog" className="text-brand text-sm">
        {t.back}
      </Link>
      <header className="flex flex-col gap-4">
        <h1 className="text-2xl leading-10 font-medium lg:text-[34px] lg:leading-[3.25rem]">
          {post.title}
        </h1>
        <p className="text-fg-muted flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
          <span>{t.readingTime(toPersianDigits(post.readingMinutes))}</span>
          {updated && (
            <span>
              {t.updatedAt}: {updated}
            </span>
          )}
        </p>
        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={blogHref({ tag })}
                  aria-label={t.tagLink(tag)}
                  className={cn(
                    "bg-surface-2 text-fg-secondary hover:text-fg inline-flex h-9 items-center rounded-full px-4 text-sm",
                    "focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-2",
                  )}
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>
      {post.coverImageUrl && (
        <div className="bg-surface-2 relative aspect-video w-full overflow-hidden rounded-3xl">
          <SmartImage
            src={post.coverImageUrl}
            alt=""
            unoptimized
            priority
            sizes="(min-width: 960px) 768px, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div
        dir="auto"
        className="blog-content"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />
    </article>
  );
}
