import { cache } from "react";
import { notFound } from "next/navigation";
import { fetchBlogPost } from "../api";
import { safeDecode } from "../date";
import { BlogPostView } from "./blog-post-view";

/** یک بار برای metadata و صفحه گرفته می‌شود. */
export const getBlogPost = cache((slug: string) => fetchBlogPost(safeDecode(slug)));

/** باید داخل <Suspense> باشد (params و داده‌ی سرور). */
export async function BlogPostContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();
  return <BlogPostView post={post} />;
}
