"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { deletePost, fetchAdminPosts, unpublishPost } from "../api";
import { adminBlogCopy as t } from "../copy";
import { blogErrorMessage } from "../errors";
import type { AdminPostSummary } from "../types";
import { PostFiltersForm, PostList, type PostFilters } from "./blog-list-view";

const PAGE_SIZE = 12;
const NO_FILTERS: PostFilters = { status: "", q: "", tag: "" };

type List =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminPostSummary[]; nextCursor: string | null };

export function BlogAdminList() {
  const [draft, setDraft] = useState<PostFilters>(NO_FILTERS);
  const [applied, setApplied] = useState<PostFilters>(NO_FILTERS);
  const [reloadKey, setReloadKey] = useState(0);
  const [list, setList] = useState<List>({ status: "loading" });
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [actionError, setActionError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    fetchAdminPosts({ ...applied, pageSize: PAGE_SIZE })
      .then((page) => {
        if (!cancelled) setList({ status: "ready", ...page });
      })
      .catch((e: unknown) => {
        if (!cancelled) setList({ status: "error", message: blogErrorMessage(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [applied, reloadKey]);

  function restart() {
    setList({ status: "loading" });
    setReloadKey((k) => k + 1);
  }

  function apply() {
    setNotice(undefined);
    setActionError(undefined);
    setList({ status: "loading" });
    setApplied({ ...draft, q: draft.q.trim(), tag: draft.tag.trim() });
  }

  async function loadMore() {
    if (list.status !== "ready" || !list.nextCursor) return;
    setLoadingMore(true);
    try {
      const page = await fetchAdminPosts({
        ...applied,
        nextCursor: list.nextCursor,
        pageSize: PAGE_SIZE,
      });
      setList({
        status: "ready",
        items: [...list.items, ...page.items],
        nextCursor: page.nextCursor,
      });
    } catch (e) {
      setActionError(blogErrorMessage(e, t.loadError));
    } finally {
      setLoadingMore(false);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    setActionError(undefined);
    try {
      await deletePost(id);
      setList((l) =>
        l.status === "ready" ? { ...l, items: l.items.filter((i) => i.id !== id) } : l,
      );
      setNotice(t.notice.deleted);
    } catch (e) {
      setActionError(blogErrorMessage(e, t.api.actionError));
    } finally {
      setConfirmingId(null);
      setBusyId(null);
    }
  }

  async function unpublish(id: string) {
    setBusyId(id);
    setActionError(undefined);
    try {
      const post = await unpublishPost(id);
      setList((l) =>
        l.status === "ready" ? { ...l, items: l.items.map((i) => (i.id === id ? post : i)) } : l,
      );
      setNotice(t.notice.unpublished);
    } catch (e) {
      setActionError(blogErrorMessage(e, t.api.actionError));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-labelledby="admin-blog-title" className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="admin-blog-title" className="text-xl font-medium">
          {t.title}
        </h2>
        <Link href="/admin/blog/new" className={buttonVariants({ size: "md" })}>
          {t.add}
        </Link>
      </div>
      <PostFiltersForm values={draft} onChange={setDraft} onApply={apply} />
      {notice && <StateMessage>{notice}</StateMessage>}
      {actionError && <StateMessage tone="error">{actionError}</StateMessage>}
      {list.status === "loading" && <StateMessage>{t.loading}</StateMessage>}
      {list.status === "error" && (
        <div className="flex flex-col items-center gap-4">
          <StateMessage tone="error" className="w-full">
            {list.message}
          </StateMessage>
          <Button variant="secondary" onClick={restart}>
            {t.retry}
          </Button>
        </div>
      )}
      {list.status === "ready" && (
        <>
          <PostList
            items={list.items}
            confirmingId={confirmingId}
            busyId={busyId}
            onAskDelete={setConfirmingId}
            onConfirmDelete={(id) => void remove(id)}
            onUnpublish={(id) => void unpublish(id)}
          />
          {list.nextCursor && (
            <div className="flex justify-center">
              <Button variant="secondary" loading={loadingMore} onClick={() => void loadMore()}>
                {t.loadMore}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
