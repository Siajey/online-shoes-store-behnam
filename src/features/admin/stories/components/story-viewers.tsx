"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { fetchStoryViewers } from "../api";
import { adminStoriesCopy as t } from "../copy";
import { formatTehran } from "../time";
import type { StoryViewer } from "../types";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; items: StoryViewer[]; nextCursor: string | null };

const PAGE_SIZE = 30;

/** فهرست بازدیدکنندگان یک استوری (فقط شناسه‌ی کاربر) با صفحه‌بندی nextCursor. */
export function StoryViewers({ id }: { id: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [more, setMore] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchStoryViewers(id, { pageSize: PAGE_SIZE })
      .then((page) => {
        if (!cancelled) setState({ status: "ready", ...page });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function loadMore() {
    if (state.status !== "ready" || !state.nextCursor) return;
    setMore(true);
    try {
      const page = await fetchStoryViewers(id, {
        nextCursor: state.nextCursor,
        pageSize: PAGE_SIZE,
      });
      setState({
        status: "ready",
        items: [...state.items, ...page.items],
        nextCursor: page.nextCursor,
      });
    } catch {
      setState({ status: "error" });
    } finally {
      setMore(false);
    }
  }

  if (state.status === "loading") return <StateMessage>{t.loading}</StateMessage>;
  if (state.status === "error")
    return <StateMessage tone="error">{t.viewers.loadError}</StateMessage>;
  return (
    <div className="bg-surface-2 flex flex-col gap-3 rounded-2xl p-4">
      <h4 className="text-sm font-medium">{t.viewers.title}</h4>
      {state.items.length === 0 ? (
        <p className="text-fg-muted text-sm">{t.viewers.empty}</p>
      ) : (
        <ul className="flex flex-col gap-2 text-xs">
          {state.items.map((v) => (
            <li
              key={`${v.userId}-${v.viewedAt}`}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span dir="ltr" className="text-fg-secondary">
                {v.userId}
              </span>
              <span className="text-fg-muted">
                {formatTehran(v.viewedAt)}
                {v.liked && ` · ${t.viewers.liked}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {state.nextCursor && (
        <div>
          <Button size="sm" variant="secondary" loading={more} onClick={() => void loadMore()}>
            {t.viewers.loadMore}
          </Button>
        </div>
      )}
    </div>
  );
}
