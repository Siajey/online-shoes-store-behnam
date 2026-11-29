/** شکل پاسخ GET /settings (docs: settings-api-front-end.md). */
export type SettingsDto = {
  hero: { imageUrl: string | null; altText: string | null };
};
