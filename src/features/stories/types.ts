export type Story = {
  id: string;
  title: string | null;
  caption: string | null;
  imageUrl: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  startsAt: string;
  expiresAt: string;
};

export type MyStoryState = { seenIds: string[]; likedIds: string[] };
