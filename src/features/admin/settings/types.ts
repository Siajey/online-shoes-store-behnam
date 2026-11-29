export type HeroSettings = {
  imageKey: string | null;
  imageUrl: string | null;
  altText: string | null;
};

/** فقط فیلدهای تغییرکرده؛ altText: null یعنی پاک کردن. */
export type HeroUpdate = { imageKey?: string; altText?: string | null };
