"use client";

import { SmartImage } from "@/components/ui/smart-image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { storiesCopy as t } from "../copy";
import { countdownOf } from "../countdown";
import { useNow } from "../use-now";
import { StoryRing } from "./story-ring";
import type { Story } from "../types";
import { useStoryState } from "../use-story-state";
import { StoryViewer } from "./story-viewer";

/** ردیف دایره‌های استوری (بدون وابستگی به سرور؛ برای تست جداست). */
export function StoryBarView({
  stories,
  seen,
  onOpen,
  now = null,
}: {
  stories: readonly Story[];
  seen: ReadonlySet<string>;
  onOpen: (index: number) => void;
  /** زمان فعلی برای شمارش معکوس؛ null = نمایش داده نمی‌شود. */
  now?: number | null;
}) {
  return (
    <nav
      aria-label={t.barLabel}
      className="mx-auto w-full max-w-300 overflow-x-clip px-4 py-5 lg:px-8 lg:py-8"
    >
      <ul className="-m-7 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto p-7 lg:gap-6">
        {stories.map((story, i) => {
          const title = story.title ?? t.untitled;
          const isSeen = seen.has(story.id);
          const count = now === null ? null : countdownOf(story.expiresAt, now);
          return (
            <li
              key={story.id}
              className="w-[calc((100%-2.25rem)/4)] flex-none snap-start lg:w-[calc((100%-4.5rem)/4)]"
            >
              <button
                type="button"
                onClick={() => onOpen(i)}
                aria-label={t.open(title)}
                className="focus-visible:outline-brand flex w-full flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 lg:gap-3"
              >
                <span className="relative block aspect-square w-full max-w-44 lg:max-w-56">
                  <StoryRing seen={isSeen} className="size-full">
                    <SmartImage
                      src={story.imageUrl}
                      alt=""
                      unoptimized
                      sizes="(min-width: 1024px) 224px, 25vw"
                      className="object-cover"
                    />
                  </StoryRing>
                  {!isSeen && count && (
                    <span
                      className={cn(
                        "absolute inset-x-0 -bottom-1 mx-auto w-fit rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap lg:text-xs",
                        count.urgent ? "bg-danger text-white" : "bg-brand text-on-brand",
                      )}
                    >
                      {count.text}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "w-full truncate text-center text-xs lg:text-sm",
                    isSeen ? "text-fg-muted" : "text-fg",
                  )}
                >
                  {title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function StoryBar({ stories }: { stories: readonly Story[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const { seen, liked, markSeen, toggleLike } = useStoryState();
  const now = useNow();
  return (
    <>
      <StoryBarView stories={stories} seen={seen} onOpen={setOpen} now={now} />
      {open !== null && (
        <StoryViewer
          stories={stories}
          startIndex={open}
          liked={liked}
          onView={markSeen}
          onLike={toggleLike}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
