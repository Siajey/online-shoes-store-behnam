import Link from "next/link";
import { blogCopy as t } from "@/features/blog/copy";

export default function BlogPostNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-300 flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-medium">{t.notFoundTitle}</h1>
      <p className="text-fg-secondary text-sm">{t.notFoundText}</p>
      <Link href="/blog" className="text-brand text-sm">
        {t.back}
      </Link>
    </main>
  );
}
