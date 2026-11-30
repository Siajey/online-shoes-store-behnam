/** شکل پاسخ GET /settings (docs: settings-hero-v2.md). */
export type SlideDto = {
  id: string;
  imageUrl: string | null;
  altText: string | null;
  title: string | null;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
};

export type SettingsDto = { hero: { slides: SlideDto[] } };
