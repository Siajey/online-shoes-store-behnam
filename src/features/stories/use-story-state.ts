"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/features/auth/use-auth";
import { fetchMyStoryState, likeStory, markStorySeen, unlikeStory } from "./api";
import { getSeenServerSnapshot, getSeenSnapshot, markSeenLocal, subscribeSeen } from "./seen-store";

const EMPTY: ReadonlySet<string> = new Set();

/**
 * دیده‌شده و لایک. مهمان: دیده‌شده در مرورگر؛ لایک او را به ورود می‌برد.
 * کاربر واردشده: وضعیت از سرور می‌آید و دیدن/لایک به سرور فرستاده می‌شود (لایک خوش‌بینانه).
 */
export function useStoryState() {
  const router = useRouter();
  const auth = useAuth();
  const authed = auth.status === "authenticated";
  const local = useSyncExternalStore(subscribeSeen, getSeenSnapshot, getSeenServerSnapshot);
  const [remote, setRemote] = useState<{ seen: ReadonlySet<string>; liked: ReadonlySet<string> }>({
    seen: EMPTY,
    liked: EMPTY,
  });

  useEffect(() => {
    if (!authed) return;
    let cancelled = false;
    fetchMyStoryState()
      .then((s) => {
        if (!cancelled) setRemote({ seen: new Set(s.seenIds), liked: new Set(s.likedIds) });
      })
      .catch(() => {
        // وضعیت شخصی نیامد؛ استوری‌ها همچنان دیده می‌شوند.
      });
    return () => {
      cancelled = true;
    };
  }, [authed]);

  const seen = useMemo(
    () => new Set([...local, ...(authed ? remote.seen : EMPTY)]),
    [local, remote.seen, authed],
  );
  const liked = authed ? remote.liked : EMPTY;

  const markSeen = useCallback(
    (id: string) => {
      markSeenLocal(id);
      if (authed) void markStorySeen(id).catch(() => {});
    },
    [authed],
  );

  const toggleLike = useCallback(
    (id: string) => {
      if (!authed) {
        router.push("/login?next=%2F");
        return;
      }
      const was = remote.liked.has(id);
      const apply = (on: boolean) =>
        setRemote((r) => {
          const next = new Set(r.liked);
          if (on) next.add(id);
          else next.delete(id);
          return { ...r, liked: next };
        });
      apply(!was);
      (was ? unlikeStory(id) : likeStory(id)).catch(() => apply(was));
    },
    [authed, remote.liked, router],
  );

  return { seen, liked, markSeen, toggleLike };
}
