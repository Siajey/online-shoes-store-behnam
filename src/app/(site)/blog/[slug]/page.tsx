import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogPostContent, getBlogPost } from "@/features/blog/components/blog-post-content";
import { blogCopy } from "@/features/blog/copy";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug).catch(() => null);
  if (!post) return { title: blogCopy.notFoundTitle };
  const title = post.seo.title ?? post.title;
  const description = post.seo.description ?? (post.excerpt || undefined);
  const image = post.seo.image ?? post.coverImageUrl;
  return {
    title,
    description,
    keywords: post.seo.keywords.length > 0 ? post.seo.keywords : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

function PostSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="bg-surface h-10 w-3/4 animate-pulse rounded-full motion-reduce:animate-none" />
      <div className="bg-surface aspect-video w-full animate-pulse rounded-3xl motion-reduce:animate-none" />
      <div className="bg-surface h-40 w-full animate-pulse rounded-3xl motion-reduce:animate-none" />
    </div>
  );
}

export default function BlogPostPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-300 px-4 py-6 lg:px-8 lg:py-10">
      <Suspense fallback={<PostSkeleton />}>
        <BlogPostContent params={params} />
      </Suspense>
    </main>
  );
}
