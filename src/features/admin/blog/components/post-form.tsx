"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { checkImage } from "@/features/admin/taxonomy/image-upload";
import { cn } from "@/lib/cn";
import {
  createPost,
  deletePost,
  fetchAdminPost,
  previewMarkdown,
  publishPost,
  unpublishPost,
  updatePost,
  uploadBlogImage,
  type PostWrite,
} from "../api";
import { adminBlogCopy as t } from "../copy";
import { blogErrorMessage } from "../errors";
import { toTehranInput } from "../time";
import { EMPTY_POST_INPUT, type AdminPost, type PostInput } from "../types";
import { validatePost, type PostErrors } from "../validation";
import "@/features/blog/blog-content.css";
import { MarkdownEditor } from "./markdown-editor";

const fieldClass =
  "bg-surface-2 text-fg border-line w-full rounded-3xl border px-5 py-3 text-base placeholder:text-fg-muted focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-2";

const toInput = (p: AdminPost): PostInput => ({
  title: p.title,
  slug: p.slug,
  tags: p.tags.join("، "),
  keywords: p.keywords.join("، "),
  metaTitle: p.metaTitle,
  metaDescription: p.metaDescription,
});

type Load =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; post: AdminPost };

/** ساخت (بدون id) یا ویرایش (با id) یک نوشته. */
export function PostForm({ id }: { id?: string }) {
  const [load, setLoad] = useState<Load>(
    id ? { status: "loading" } : { status: "ready", post: null as never },
  );

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchAdminPost(id)
      .then((post) => {
        if (!cancelled) setLoad({ status: "ready", post });
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoad({ status: "error", message: blogErrorMessage(e, t.form.notFound) });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (load.status === "loading") return <StateMessage>{t.form.loading}</StateMessage>;
  if (load.status === "error")
    return (
      <div className="flex flex-col items-center gap-4">
        <StateMessage tone="error" className="w-full">
          {load.message}
        </StateMessage>
        <Link href="/admin/blog" className="text-brand text-sm">
          {t.form.back}
        </Link>
      </div>
    );
  return <PostFormBody key={id ?? "new"} initial={id ? load.post : null} />;
}

function PostFormBody({ initial }: { initial: AdminPost | null }) {
  const router = useRouter();
  const coverId = useId();
  const [post, setPost] = useState<AdminPost | null>(initial);
  const [values, setValues] = useState<PostInput>(initial ? toInput(initial) : EMPTY_POST_INPUT);
  const [markdown, setMarkdown] = useState(initial?.contentMarkdown ?? "");
  const [cover, setCover] = useState<{ key: string | null; url: string | null }>({
    key: initial?.coverImageKey ?? null,
    url: initial?.coverImageUrl ?? null,
  });
  const [publishAt, setPublishAt] = useState(
    initial?.scheduled ? toTehranInput(initial.publishedAt) : "",
  );
  const [errors, setErrors] = useState<PostErrors>({});
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [coverProblem, setCoverProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [preview, setPreview] = useState<
    | { status: "idle" }
    | { status: "loading" }
    | { status: "error" }
    | { status: "ready"; html: string }
  >({ status: "idle" });

  const initialMarkdown = useMemo(() => initial?.contentMarkdown ?? "", [initial]);

  const previewRequest = useRef(0);

  /** با رفتن به تب پیش‌نمایش، متن فعلی به سرور فرستاده می‌شود (در این تب متن عوض نمی‌شود). */
  function showTab(next: "write" | "preview") {
    setTab(next);
    if (next !== "preview") return;
    const request = ++previewRequest.current;
    setPreview({ status: "loading" });
    previewMarkdown(markdown)
      .then((html) => {
        if (request === previewRequest.current) setPreview({ status: "ready", html });
      })
      .catch(() => {
        if (request === previewRequest.current) setPreview({ status: "error" });
      });
  }

  const msg = (key: keyof PostErrors) => (errors[key] ? t.errors[errors[key]!] : undefined);

  async function pickCover(file: File | null) {
    if (!file) return;
    const problem = checkImage("category", file);
    if (problem) {
      setCoverProblem(t.api.imageProblems[problem]);
      return;
    }
    setCoverProblem(null);
    setBusy(t.form.coverUploading);
    try {
      const { key, publicUrl } = await uploadBlogImage(file);
      setCover({ key, url: publicUrl });
    } catch (e) {
      setCoverProblem(blogErrorMessage(e, t.api.actionError));
    } finally {
      setBusy(null);
    }
  }

  /** ذخیره (ساخت یا ویرایش). نوشته‌ی ذخیره‌شده را برمی‌گرداند یا در خطا null. */
  async function save(): Promise<AdminPost | null> {
    const result = validatePost(values, markdown, publishAt);
    if (!result.ok) {
      setErrors(result.errors);
      return null;
    }
    setErrors({});
    setFormError(undefined);
    const v = result.value;
    try {
      if (!post) {
        const body: PostWrite & { title: string } = {
          title: v.title,
          contentMarkdown: markdown,
          tags: v.tags,
          keywords: v.keywords,
          ...(v.slug ? { slug: v.slug } : {}),
          ...(cover.key ? { coverImageKey: cover.key } : {}),
          ...(v.metaTitle ? { metaTitle: v.metaTitle } : {}),
          ...(v.metaDescription ? { metaDescription: v.metaDescription } : {}),
        };
        return await createPost(body);
      }
      const body: PostWrite = {
        title: v.title,
        contentMarkdown: markdown,
        tags: v.tags,
        keywords: v.keywords,
        coverImageKey: cover.key,
        metaTitle: v.metaTitle || null,
        metaDescription: v.metaDescription || null,
        // نشانی فقط اگر عوض شده بفرستیم (تغییر نشانی لینک قبلی را از کار می‌اندازد).
        ...(v.slug && v.slug !== post.slug ? { slug: v.slug } : {}),
      };
      return await updatePost(post.id, body);
    } catch (e) {
      setFormError(blogErrorMessage(e, t.api.saveError));
      return null;
    }
  }

  /** بعد از ساخت، صفحه‌ی ویرایش همان نوشته باز می‌شود. */
  function afterCreate(saved: AdminPost) {
    if (!post) router.replace(`/admin/blog/${encodeURIComponent(saved.id)}`);
  }

  async function onSave() {
    setNotice(undefined);
    setBusy(t.form.saving);
    const saved = await save();
    setBusy(null);
    if (!saved) return;
    setPost(saved);
    setNotice(t.notice.saved);
    afterCreate(saved);
  }

  async function onPublish() {
    setNotice(undefined);
    setBusy(t.form.publishing);
    const saved = await save();
    if (!saved) {
      setBusy(null);
      return;
    }
    const result = validatePost(values, markdown, publishAt);
    const when = result.ok ? result.publishAt : null;
    try {
      const published = await publishPost(saved.id, when ?? undefined);
      setPost(published);
      setNotice(published.scheduled ? t.notice.scheduled : t.notice.published);
      afterCreate(published);
    } catch (e) {
      // ذخیره انجام شده؛ فقط انتشار شکست خورده است.
      setPost(saved);
      setFormError(blogErrorMessage(e, t.api.actionError));
      afterCreate(saved);
    } finally {
      setBusy(null);
    }
  }

  async function onUnpublish() {
    if (!post) return;
    setBusy(t.form.saving);
    setNotice(undefined);
    setFormError(undefined);
    try {
      setPost(await unpublishPost(post.id));
      setPublishAt("");
      setNotice(t.notice.unpublished);
    } catch (e) {
      setFormError(blogErrorMessage(e, t.api.actionError));
    } finally {
      setBusy(null);
    }
  }

  async function onDelete() {
    if (!post) return;
    setBusy(t.form.saving);
    try {
      await deletePost(post.id);
      router.replace("/admin/blog");
    } catch (e) {
      setFormError(blogErrorMessage(e, t.api.actionError));
      setConfirmDelete(false);
      setBusy(null);
    }
  }

  const disabled = busy !== null;
  const status = !post
    ? null
    : post.status === "draft"
      ? "draft"
      : post.scheduled
        ? "scheduled"
        : "published";

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        void onSave();
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-medium">{post ? t.form.editTitle : t.form.newTitle}</h2>
        <div className="flex items-center gap-3">
          {status && (
            <Badge
              size="sm"
              variant={
                status === "published" ? "success" : status === "scheduled" ? "warning" : "neutral"
              }
            >
              {t.statuses[status]}
            </Badge>
          )}
          <Link href="/admin/blog" className="text-brand text-sm">
            {t.form.back}
          </Link>
        </div>
      </div>

      <div className="rounded-card bg-surface flex flex-col gap-4 p-5">
        <Input
          label={t.form.title}
          value={values.title}
          error={msg("title")}
          disabled={disabled}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
        />
        <Input
          label={t.form.slug}
          ltr
          hint={t.form.slugHint}
          value={values.slug}
          error={msg("slug")}
          disabled={disabled}
          onChange={(e) => setValues({ ...values, slug: e.target.value })}
        />
      </div>

      <div className="rounded-card bg-surface flex flex-col gap-4 p-5">
        <div role="tablist" className="flex gap-2">
          {(["write", "preview"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => showTab(k)}
              className={cn(
                "focus-visible:outline-brand h-10 rounded-full px-5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2",
                tab === k ? "bg-brand text-on-brand font-medium" : "bg-surface-2 text-fg-secondary",
              )}
            >
              {t.form.tabs[k]}
            </button>
          ))}
        </div>
        <span className="text-fg-secondary text-sm">{t.form.content}</span>
        {/* ویرایشگر همیشه سر جاست (فقط پنهان می‌شود) تا متن و موقعیت نشانگر از بین نرود. */}
        <div hidden={tab !== "write"}>
          <MarkdownEditor initial={initialMarkdown} onChange={setMarkdown} disabled={disabled} />
        </div>
        {tab === "preview" && (
          <div className="bg-surface-2 border-line min-h-72 rounded-3xl border p-5">
            {preview.status === "loading" && (
              <p className="text-fg-muted text-sm">{t.form.previewLoading}</p>
            )}
            {preview.status === "error" && (
              <p role="alert" className="text-danger text-sm">
                {t.form.previewError}
              </p>
            )}
            {preview.status === "ready" &&
              (preview.html.trim() ? (
                <div
                  dir="auto"
                  className="blog-content"
                  dangerouslySetInnerHTML={{ __html: preview.html }}
                />
              ) : (
                <p className="text-fg-muted text-sm">{t.form.previewEmpty}</p>
              ))}
          </div>
        )}
        {msg("content") && (
          <p role="alert" className="text-danger px-2 text-sm">
            {msg("content")}
          </p>
        )}
      </div>

      <div className="rounded-card bg-surface flex flex-col gap-3 p-5">
        <label htmlFor={coverId} className="text-fg-secondary text-sm">
          {t.form.cover}
        </label>
        {cover.url && (
          <figure className="flex flex-col gap-1">
            <figcaption className="text-fg-secondary text-xs">{t.form.coverChosen}</figcaption>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover.url}
              alt=""
              className="bg-surface-2 border-line h-40 w-72 max-w-full rounded-2xl border object-cover"
            />
          </figure>
        )}
        <input
          id={coverId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled}
          className="text-sm"
          onChange={(e) => {
            void pickCover(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
        {cover.key && (
          <div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              onClick={() => setCover({ key: null, url: null })}
            >
              {t.form.coverRemove}
            </Button>
          </div>
        )}
        <p className="text-fg-muted px-2 text-sm">{t.form.coverHint}</p>
        {coverProblem && (
          <p role="alert" className="text-danger px-2 text-sm">
            {coverProblem}
          </p>
        )}
      </div>

      <div className="rounded-card bg-surface flex flex-col gap-4 p-5">
        <Input
          label={t.form.tags}
          hint={t.form.tagsHint}
          value={values.tags}
          error={msg("tags")}
          disabled={disabled}
          onChange={(e) => setValues({ ...values, tags: e.target.value })}
        />
        <Input
          label={t.form.keywords}
          hint={t.form.keywordsHint}
          value={values.keywords}
          error={msg("keywords")}
          disabled={disabled}
          onChange={(e) => setValues({ ...values, keywords: e.target.value })}
        />
        <Input
          label={t.form.metaTitle}
          value={values.metaTitle}
          error={msg("metaTitle")}
          disabled={disabled}
          onChange={(e) => setValues({ ...values, metaTitle: e.target.value })}
        />
        <div className="flex flex-col gap-2">
          <label htmlFor={`${coverId}-meta`} className="text-fg-secondary text-sm">
            {t.form.metaDescription}
          </label>
          <textarea
            id={`${coverId}-meta`}
            rows={3}
            value={values.metaDescription}
            disabled={disabled}
            aria-invalid={errors.metaDescription ? true : undefined}
            className={cn(fieldClass, errors.metaDescription && "border-danger")}
            onChange={(e) => setValues({ ...values, metaDescription: e.target.value })}
          />
          {msg("metaDescription") && (
            <p role="alert" className="text-danger px-2 text-sm">
              {msg("metaDescription")}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-card bg-surface flex flex-col gap-4 p-5">
        <Input
          label={t.form.publishAt}
          type="datetime-local"
          ltr
          hint={t.form.publishAtHint}
          value={publishAt}
          error={msg("publishAt")}
          disabled={disabled}
          onChange={(e) => setPublishAt(e.target.value)}
        />
        {formError && <StateMessage tone="error">{formError}</StateMessage>}
        {notice && <StateMessage>{notice}</StateMessage>}
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            variant="secondary"
            loading={busy === t.form.saving}
            disabled={disabled}
          >
            {t.form.save}
          </Button>
          <Button
            type="button"
            loading={busy === t.form.publishing}
            disabled={disabled}
            onClick={() => void onPublish()}
          >
            {publishAt ? t.form.schedule : t.form.publish}
          </Button>
          {post?.status === "published" && (
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              onClick={() => void onUnpublish()}
            >
              {t.form.unpublish}
            </Button>
          )}
          {post && !confirmDelete && (
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              onClick={() => setConfirmDelete(true)}
            >
              {t.form.delete}
            </Button>
          )}
        </div>
        {busy === t.form.coverUploading && <p className="text-fg-muted text-sm">{busy}</p>}
        {confirmDelete && (
          <div role="group" className="flex flex-col gap-3">
            <p className="text-danger text-sm">{t.confirm.delete}</p>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="danger"
                disabled={disabled}
                onClick={() => void onDelete()}
              >
                {t.confirm.deleteYes}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={disabled}
                onClick={() => setConfirmDelete(false)}
              >
                {t.confirm.cancel}
              </Button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
