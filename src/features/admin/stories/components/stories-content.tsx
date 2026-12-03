"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { checkImage, taxonomyErrorMessage } from "@/features/admin/taxonomy/image-upload";
import { createStory, deleteStory, fetchAdminStories, updateStory, uploadStoryImage } from "../api";
import { adminStoriesCopy as t } from "../copy";
import { toTehranInput } from "../time";
import { EMPTY_STORY_INPUT, type AdminStory, type StoryInput, type StoryStatus } from "../types";
import { validateStory, type StoryErrors } from "../validation";
import { StoryViewers } from "./story-viewers";
import { StatusFilter, StoryForm, StoryList } from "./stories-view";

const PAGE_SIZE = 30;
// سیاست تصویر استوری (jpg/png/webp تا ۵ مگابایت) با سیاست «دسته» یکی است.
const IMAGE_KIND = "category" as const;

type List =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminStory[]; nextCursor: string | null };
type Mode = { kind: "list" } | { kind: "add" } | { kind: "edit"; story: AdminStory };

const toInput = (s: AdminStory): StoryInput => ({
  title: s.title ?? "",
  caption: s.caption ?? "",
  ctaLabel: s.ctaLabel ?? "",
  ctaHref: s.ctaHref ?? "",
  startsAt: toTehranInput(s.startsAt),
  expiresAt: toTehranInput(s.expiresAt),
  position: String(s.position),
  isActive: s.isActive,
});

export function StoriesContent() {
  const [status, setStatus] = useState<StoryStatus | "">("");
  const [reloadKey, setReloadKey] = useState(0);
  const [list, setList] = useState<List>({ status: "loading" });
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [values, setValues] = useState<StoryInput>(EMPTY_STORY_INPUT);
  const [errors, setErrors] = useState<StoryErrors>({});
  const [formError, setFormError] = useState<string>();
  const [pendingLabel, setPendingLabel] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [imageProblem, setImageProblem] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewersOpenId, setViewersOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [loadingMore, setLoadingMore] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminStories({ status, pageSize: PAGE_SIZE })
      .then((page) => {
        if (!cancelled) setList({ status: "ready", ...page });
      })
      .catch((e: unknown) => {
        if (!cancelled) setList({ status: "error", message: taxonomyErrorMessage(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [status, reloadKey]);

  function restart() {
    setList({ status: "loading" });
    setReloadKey((k) => k + 1);
  }

  function openForm(next: Mode) {
    setMode(next);
    setValues(next.kind === "edit" ? toInput(next.story) : EMPTY_STORY_INPUT);
    setErrors({});
    setFormError(undefined);
    setFile(null);
    setImageProblem(null);
    setNotice(undefined);
    setActionError(undefined);
    setConfirmingId(null);
  }

  function pickImage(next: File | null) {
    if (!next) {
      setFile(null);
      setImageProblem(null);
      return;
    }
    const problem = checkImage(IMAGE_KIND, next);
    if (problem) {
      setFile(null);
      setImageProblem(t.imageProblems[problem]);
      return;
    }
    setImageProblem(null);
    setFile(next);
  }

  function replace(updated: AdminStory) {
    setList((l) =>
      l.status === "ready"
        ? { ...l, items: l.items.map((i) => (i.id === updated.id ? updated : i)) }
        : l,
    );
  }

  async function submit() {
    const editing = mode.kind === "edit" ? mode.story : null;
    const result = validateStory(values, editing ? "edit" : "create");
    const needImage = !editing && !file;
    if (!result.ok || needImage) {
      setErrors(result.ok ? {} : result.errors);
      if (needImage) setImageProblem(t.imageRequired);
      return;
    }
    setErrors({});
    setFormError(undefined);
    try {
      if (editing) {
        setPendingLabel(t.saving);
        replace(await updateStory(editing.id, result.value));
        setMode({ kind: "list" });
      } else if (file) {
        // اول تصویر آپلود می‌شود؛ فقط بعد از موفقیت استوری ساخته می‌شود.
        setPendingLabel(t.uploading);
        const imageKey = await uploadStoryImage(file);
        setPendingLabel(t.saving);
        await createStory({ ...result.value, imageKey });
        setMode({ kind: "list" });
        restart();
      }
    } catch (e) {
      setFormError(taxonomyErrorMessage(e, t.saveError));
    } finally {
      setPendingLabel(null);
    }
  }

  async function toggleActive(s: AdminStory) {
    setBusyId(s.id);
    setActionError(undefined);
    setNotice(undefined);
    try {
      replace(await updateStory(s.id, { isActive: !s.isActive }));
    } catch (e) {
      setActionError(taxonomyErrorMessage(e, t.actionError));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    setActionError(undefined);
    try {
      await deleteStory(id);
      setList((l) =>
        l.status === "ready" ? { ...l, items: l.items.filter((i) => i.id !== id) } : l,
      );
      setNotice(t.deleted);
      if (viewersOpenId === id) setViewersOpenId(null);
    } catch (e) {
      setActionError(taxonomyErrorMessage(e, t.actionError));
    } finally {
      setConfirmingId(null);
      setBusyId(null);
    }
  }

  async function loadMore() {
    if (list.status !== "ready" || !list.nextCursor) return;
    setLoadingMore(true);
    try {
      const page = await fetchAdminStories({
        status,
        nextCursor: list.nextCursor,
        pageSize: PAGE_SIZE,
      });
      setList({
        status: "ready",
        items: [...list.items, ...page.items],
        nextCursor: page.nextCursor,
      });
    } catch (e) {
      setActionError(taxonomyErrorMessage(e, t.loadError));
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section aria-labelledby="admin-stories-title" className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="admin-stories-title" className="text-xl font-medium">
          {t.title}
        </h2>
        {mode.kind === "list" && <Button onClick={() => openForm({ kind: "add" })}>{t.add}</Button>}
      </div>

      {mode.kind !== "list" ? (
        <StoryForm
          editing={mode.kind === "edit" ? mode.story : null}
          values={values}
          errors={errors}
          formError={formError}
          pending={pendingLabel !== null}
          pendingLabel={pendingLabel ?? t.saving}
          image={{
            previewUrl,
            fileName: file?.name ?? null,
            problem: imageProblem,
            onPick: pickImage,
          }}
          onChange={setValues}
          onSubmit={() => void submit()}
          onCancel={() => setMode({ kind: "list" })}
        />
      ) : (
        <>
          <StatusFilter
            value={status}
            onChange={(next) => {
              setStatus(next);
              setNotice(undefined);
              setList({ status: "loading" });
            }}
          />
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
              <StoryList
                items={list.items}
                confirmingId={confirmingId}
                busyId={busyId}
                viewersOpenId={viewersOpenId}
                renderViewers={(id) => <StoryViewers id={id} />}
                onEdit={(s) => openForm({ kind: "edit", story: s })}
                onToggleActive={(s) => void toggleActive(s)}
                onToggleViewers={(id) => setViewersOpenId((cur) => (cur === id ? null : id))}
                onAskDelete={setConfirmingId}
                onConfirmDelete={(id) => void remove(id)}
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
        </>
      )}
    </section>
  );
}
