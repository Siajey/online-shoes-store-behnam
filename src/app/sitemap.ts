import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { fetchBlogSitemap } from "@/features/blog/api";
import { absoluteUrl, buildSitemap } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await fetchBlogSitemap().catch(() => []);
  return [
    ...buildSitemap(siteConfig.url),
    { url: absoluteUrl(siteConfig.url, "/blog") },
    ...posts.map((p) => ({
      url: absoluteUrl(siteConfig.url, `/blog/${encodeURIComponent(p.slug)}`),
      lastModified: p.updatedAt,
    })),
  ];
}
