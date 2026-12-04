export type BlogPostSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  readingMinutes: number;
  coverImageUrl: string | null;
  tags: string[];
  publishedAt: string;
};

export type BlogPost = BlogPostSummary & {
  contentHtml: string;
  updatedAt: string;
  seo: {
    title: string | null;
    description: string | null;
    keywords: string[];
    image: string | null;
  };
};

export type BlogTag = { tag: string; count: number };
