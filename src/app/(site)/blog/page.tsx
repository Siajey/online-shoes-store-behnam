import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogListContent } from "@/features/blog/components/blog-list-content";
import { blogCopy } from "@/features/blog/copy";
import type { RawSearchParams } from "@/features/blog/params";

export const metadata: Metadata = { title: blogCopy.title, description: blogCopy.description };

function PageSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-6">
      <div className="bg-surface h-9 w-40 animate-pulse rounded-full motion-reduce:animate-none" />
      <div className="bg-surface h-13 w-full animate-pulse rounded-full motion-reduce:animate-none" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="bg-surface rounded-card h-80 animate-pulse motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}

export default function BlogPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <main className="mx-auto w-full max-w-300 px-4 py-6 lg:px-8 lg:py-10">
      <Suspense fallback={<PageSkeleton />}>
        <BlogListContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
