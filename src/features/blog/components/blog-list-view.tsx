import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { blogCopy as t } from "../copy";
import { blogHref, type BlogFilters } from "../params";
import type { BlogPostSummary, BlogTag } from "../types";
import { BlogLoadMore } from "./blog-load-more";

const chip =
  "focus-visible:outline-brand inline-flex h-10 flex-none items-center rounded-full px-4 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2";

/** صفحه‌ی فهرست بلاگ: جست‌وجو، برچسب‌ها، شبکه‌ی مقاله‌ها. بدون وابستگی به سرور؛ برای تست جداست. */
export function BlogListView({
  filters,
  tags,
  posts,
  nextCursor,
  failed,
}: {
  filters: BlogFilters;
  tags: readonly BlogTag[];
  posts: readonly BlogPostSummary[];
  nextCursor: string | null;
  failed: boolean;
}) {
  const filtered = Boolean(filters.q || filters.tag);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-medium lg:text-[32px]">{t.title}</h1>
        <p className="text-fg-secondary text-sm leading-7">{t.intro}</p>
      </header>

      <form method="get" action="/blog" role="search" className="flex items-end gap-3">
        {filters.tag && <input type="hidden" name="tag" value={filters.tag} />}
        <div className="flex-1">
          <Input
            label={t.searchLabel}
            name="q"
            type="search"
            maxLength={100}
            defaultValue={filters.q ?? ""}
          />
        </div>
        <Button type="submit" size="lg">
          {t.searchButton}
        </Button>
      </form>

      {tags.length > 0 && (
        <nav
          aria-label={t.tagsLabel}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0"
        >
          <Link
            href={blogHref({ q: filters.q })}
            aria-current={!filters.tag ? "true" : undefined}
            className={cn(
              chip,
              !filters.tag
                ? "bg-brand text-on-brand font-medium"
                : "bg-surface-2 text-fg-secondary hover:text-fg",
            )}
          >
            {t.allTags}
          </Link>
          {tags.map((x) => {
            const active = filters.tag === x.tag;
            return (
              <Link
                key={x.tag}
                href={blogHref({ q: filters.q, tag: x.tag })}
                aria-current={active ? "true" : undefined}
                className={cn(
                  chip,
                  active
                    ? "bg-brand text-on-brand font-medium"
                    : "bg-surface-2 text-fg-secondary hover:text-fg",
                )}
              >
                {x.tag}
                <span className="text-fg-muted ms-2 text-xs">{toPersianDigits(x.count)}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {filters.q && <p className="text-fg-secondary text-sm">{t.resultsFor(filters.q)}</p>}

      {failed ? (
        <StateMessage tone="error">{t.loadError}</StateMessage>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center gap-4">
          <StateMessage>{t.empty}</StateMessage>
          {filtered && (
            <Link href="/blog" className="text-brand text-sm">
              {t.clearFilters}
            </Link>
          )}
        </div>
      ) : (
        <BlogLoadMore initial={posts} initialCursor={nextCursor} filters={filters} />
      )}
    </div>
  );
}
