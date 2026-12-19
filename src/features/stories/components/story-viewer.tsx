"use client";

import { SmartImage } from "@/components/ui/smart-image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { glass } from "@/lib/glass";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import { storiesCopy as t } from "../copy";
import { countdownOf } from "../countdown";
import { isInternalHref } from "../href";
import { classifyGesture, tapAction } from "../tap-zone";
import type { Story } from "../types";
import { useNow } from "../use-now";
import { useParallax } from "../use-parallax";

/** مدت نمایش هر استوری */
const DURATION_MS = 6000;
/** مدت انیمیشن «بلند شدن کفش» پیش از رفتن به لینک */
const LIFT_MS = 260;
const QUERY = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const media = window.matchMedia(QUERY);
      media.addEventListener("change", cb);
      return () => media.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

type Props = {
  stories: readonly Story[];
  startIndex: number;
  liked: ReadonlySet<string>;
  onView: (id: string) => void;
  onLike: (id: string) => void;
  onClose: () => void;
};

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}

/** نمایشگر تمام‌صفحه: نوار پیشرفت، ضربه برای بعدی/قبلی، نگه‌داشتن برای مکث، لایک و دکمه‌ی فراخوان. */
export function StoryViewer({ stories, startIndex, liked, onView, onLike, onClose }: Props) {
  const [index, setIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(0);
  const router = useRouter();
  const now = useNow();
  const down = useRef({ x: 0, y: 0, t: 0 });
  const [lifting, setLifting] = useState(false);
  const reduceMotion = useReducedMotion();
  const story = stories[index];
  const { ref: parallaxRef, onPointerMove } = useParallax(!reduceMotion);
  const last = stories.length - 1;

  const goTo = useCallback((next: number) => {
    elapsed.current = 0;
    setProgress(0);
    setIndex(next);
  }, []);
  const goNext = useCallback(() => {
    if (index >= last) onClose();
    else goTo(index + 1);
  }, [index, last, onClose, goTo]);
  const goPrev = useCallback(() => goTo(Math.max(0, index - 1)), [index, goTo]);

  const ctaLabel = story?.ctaLabel;
  const ctaHref = story?.ctaHref;
  const cta = useMemo(
    () => (ctaLabel && ctaHref ? { label: ctaLabel, href: ctaHref } : null),
    [ctaLabel, ctaHref],
  );

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** کشیدن به بالا: تصویر کمی بلند می‌شود، گوشی لرزش کوتاه می‌دهد و لینک باز می‌شود. */
  const openCta = useCallback(() => {
    if (!cta || lifting) return;
    navigator.vibrate?.(15);
    const go = () => {
      if (isInternalHref(cta.href)) {
        onClose();
        router.push(cta.href);
      } else {
        window.open(cta.href, "_blank", "noopener,noreferrer");
        setLifting(false);
        setPaused(false);
      }
    };
    if (reduceMotion) {
      go();
      return;
    }
    setPaused(true);
    setLifting(true);
    timer.current = setTimeout(go, LIFT_MS);
  }, [cta, lifting, reduceMotion, onClose, router]);

  // زمان‌سنج؛ با مکث یا «کاهش حرکت» سیستم (مثل بقیه‌ی انیمیشن‌های سایت) خودکار جلو نمی‌رود.
  useEffect(() => {
    if (paused || reduceMotion) return;
    let raf = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      elapsed.current += Math.min(now - lastTime, 100);
      lastTime = now;
      const ratio = elapsed.current / DURATION_MS;
      if (ratio >= 1) {
        goNext();
        return;
      }
      setProgress(ratio);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, reduceMotion, goNext]);

  // هر استوری که باز شود «دیده» ثبت می‌شود.
  const storyId = story?.id;
  useEffect(() => {
    if (storyId) onView(storyId);
  }, [storyId, onView]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // راست‌به‌چپ: فلش چپ = بعدی
      else if (e.key === "ArrowLeft") goNext();
      else if (e.key === "ArrowRight") goPrev();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, onClose]);

  if (!story) return null;
  const isLiked = liked.has(story.id);
  const count = now === null ? null : countdownOf(story.expiresAt, now);
  const ctaClass =
    "bg-brand text-on-brand pointer-events-auto rounded-full px-6 py-3 text-sm font-medium";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={story.title ?? t.dialogLabel}
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/90"
    >
      <div className="relative h-dvh w-full max-w-md overflow-hidden bg-black lg:h-[min(90dvh,52rem)] lg:rounded-3xl">
        <div
          className="absolute inset-0 transition-[transform,opacity] duration-250 ease-out motion-reduce:transition-none"
          style={lifting ? { transform: "translateY(-8%) scale(1.04)", opacity: 0.55 } : undefined}
        >
          <div
            ref={parallaxRef}
            className="absolute inset-0 transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={reduceMotion ? undefined : { transform: "scale(1.1)" }}
          >
            <SmartImage
              src={story.imageUrl}
              alt={story.caption ?? story.title ?? ""}
              unoptimized
              priority
              sizes="448px"
              className="object-cover"
            />
          </div>
        </div>

        <div
          role="presentation"
          className="absolute inset-0 touch-none select-none"
          onPointerMove={onPointerMove}
          onPointerDown={(e) => {
            down.current = { x: e.clientX, y: e.clientY, t: Date.now() };
            setPaused(true);
          }}
          onPointerUp={(e) => {
            if (lifting) return;
            setPaused(false);
            const g = classifyGesture(
              e.clientX - down.current.x,
              e.clientY - down.current.y,
              Date.now() - down.current.t,
            );
            if (g === "swipe-up") openCta();
            else if (g === "swipe-down") onClose();
            else if (g === "tap") {
              const rect = e.currentTarget.getBoundingClientRect();
              const action = tapAction((e.clientX - rect.left) / rect.width);
              if (action === "next") goNext();
              else goPrev();
            }
          }}
          onPointerCancel={() => setPaused(false)}
          onPointerLeave={() => setPaused(false)}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/60 to-transparent px-3 pt-3 pb-10">
          <div aria-hidden="true" className="flex gap-1">
            {stories.map((s, i) => (
              <span key={s.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
                <span
                  className="block h-full bg-white"
                  style={{ width: `${i < index ? 100 : i === index ? progress * 100 : 0}%` }}
                />
              </span>
            ))}
          </div>
          <span className="sr-only">
            {t.position(toPersianDigits(index + 1), toPersianDigits(stories.length))}
          </span>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className={cn("flex min-w-0 items-center gap-2 rounded-full px-4 py-2", glass)}>
              <p className="text-fg min-w-0 truncate text-sm font-medium">
                {story.title ?? t.untitled}
              </p>
              {count && (
                <span
                  className={cn(
                    "flex-none rounded-full px-2 py-0.5 text-[11px] font-medium",
                    count.urgent ? "bg-danger text-white" : "bg-brand text-on-brand",
                  )}
                >
                  {count.text}
                </span>
              )}
            </div>
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label={t.close}
              className={cn(
                "text-fg pointer-events-auto flex size-10 flex-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                glass,
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-4 bg-linear-to-t from-black/70 to-transparent px-4 pt-16 pb-6">
          {story.caption && (
            <p className={cn("text-fg rounded-2xl p-4 text-sm leading-7", glass)}>
              {story.caption}
            </p>
          )}
          {cta && (
            <p
              aria-hidden="true"
              className="flex flex-col items-center text-xs text-white/90 motion-safe:animate-bounce"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 15l6-6 6 6" />
              </svg>
              {t.swipeHint}
            </p>
          )}
          <div className="flex items-center justify-between gap-3">
            {cta ? (
              isInternalHref(cta.href) ? (
                <Link href={cta.href} onClick={onClose} className={ctaClass}>
                  {cta.label}
                </Link>
              ) : (
                <a href={cta.href} target="_blank" rel="noopener noreferrer" className={ctaClass}>
                  {cta.label}
                </a>
              )
            ) : (
              <span />
            )}
            <button
              type="button"
              aria-pressed={isLiked}
              aria-label={isLiked ? t.unlike : t.like}
              onClick={() => onLike(story.id)}
              className={cn(
                "pointer-events-auto flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                glass,
                isLiked ? "text-danger" : "text-fg",
              )}
            >
              <HeartIcon filled={isLiked} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
