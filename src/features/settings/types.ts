/** یک اسلاید hero که برای نمایش در سایت آماده است. */
export type HeroSlideSetting = {
  id: string;
  imageUrl: string;
  altText: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
};

export type SiteSettings = { hero: { slides: HeroSlideSetting[] } };
