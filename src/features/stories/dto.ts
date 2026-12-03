export type StoryDto = {
  id: string;
  title: string | null;
  caption: string | null;
  imageUrl: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  startsAt: string;
  expiresAt: string;
};

export type StoriesDto = { stories: StoryDto[] };
export type MyStoryStateDto = { seenIds?: string[]; likedIds?: string[] };
