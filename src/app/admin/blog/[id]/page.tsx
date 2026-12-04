import { Suspense } from "react";
import { PostForm } from "@/features/admin/blog/components/post-form";

async function Editor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostForm id={id} />;
}

export default function AdminBlogEditPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <Editor params={params} />
    </Suspense>
  );
}
