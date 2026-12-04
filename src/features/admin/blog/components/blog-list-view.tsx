import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { toPersianDigits } from "@/lib/format";
import { adminBlogCopy as t } from "../copy";
import { formatTehran } from "../time";
import { POST_STATUSES, type AdminPostSummary, type PostStatus } from "../types";

export type PostFilters = { status: PostStatus | ""; q: string; tag: string };

/** فرم فیلتر؛ با «اعمال» ارسال می‌شود تا با هر نویسه درخواست نرود. */
export function PostFiltersForm({
  values,
  onChange,
  onApply,
}: {
  values: PostFilters;
  onChange: (next: PostFilters) => void;
  onApply: () => void;
}) {
  return (
    <form
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <Select
        label={t.filters.status}
        value={values.status}
        onChange={(e) => onChange({ ...values, status: e.target.value as PostStatus | "" })}
        options={[
          { value: "", label: t.filters.all },
          ...POST_STATUSES.map((s) => ({
            value: s,
            label: s === "draft" ? t.statuses.draft : t.statuses.published,
          })),
        ]}
      />
      <Input
        label={t.filters.search}
        type="search"
        value={values.q}
        maxLength={100}
        onChange={(e) => onChange({ ...values, q: e.target.value })}
      />
      <Input
        label={t.filters.tag}
        value={values.tag}
        maxLength={30}
        onChange={(e) => onChange({ ...values, tag: e.target.value })}
      />
      <div className="flex items-end">
        <Button type="submit" variant="secondary" size="lg" fullWidth>
          {t.filters.apply}
        </Button>
      </div>
    </form>
  );
}

const statusOf = (p: AdminPostSummary) =>
  p.status === "draft" ? "draft" : p.scheduled ? "scheduled" : "published";
const VARIANT = { draft: "neutral", published: "success", scheduled: "warning" } as const;

export type PostListProps = {
  items: readonly AdminPostSummary[];
  confirmingId: string | null;
  busyId: string | null;
  onAskDelete: (id: string | null) => void;
  onConfirmDelete: (id: string) => void;
  onUnpublish: (id: string) => void;
};

export function PostList({
  items,
  confirmingId,
  busyId,
  onAskDelete,
  onConfirmDelete,
  onUnpublish,
}: PostListProps) {
  if (items.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((p) => {
        const busy = busyId === p.id;
        const status = statusOf(p);
        return (
          <li key={p.id} className="rounded-card bg-surface flex flex-col gap-3 p-4">
            <div className="flex gap-4">
              {p.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.coverImageUrl}
                  alt=""
                  className="bg-surface-2 h-20 w-32 flex-none rounded-2xl object-cover"
                />
              ) : (
                <div aria-hidden="true" className="bg-surface-2 h-20 w-32 flex-none rounded-2xl" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{p.title}</span>
                  <Badge size="sm" variant={VARIANT[status]}>
                    {t.statuses[status]}
                  </Badge>
                </div>
                {p.excerpt && (
                  <p className="text-fg-secondary line-clamp-2 text-sm leading-7">{p.excerpt}</p>
                )}
                <p className="text-fg-muted flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  <span dir="ltr">{p.slug}</span>
                  <span>{t.row.minutes(toPersianDigits(p.readingMinutes))}</span>
                  {p.publishedAt && (
                    <span>
                      {t.row.published}: {formatTehran(p.publishedAt)}
                    </span>
                  )}
                  <span>
                    {t.row.updated}: {formatTehran(p.updatedAt)}
                  </span>
                </p>
                {p.tags.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <li
                        key={tag}
                        className="bg-surface-2 text-fg-secondary rounded-full px-2.5 py-0.5 text-xs"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {confirmingId === p.id ? (
              <div role="group" className="flex flex-col gap-3">
                <p className="text-danger text-sm">{t.confirm.delete}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={() => onConfirmDelete(p.id)}
                  >
                    {t.confirm.deleteYes}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => onAskDelete(null)}
                  >
                    {t.confirm.cancel}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/blog/${encodeURIComponent(p.id)}`}
                  className="bg-surface-2 text-fg focus-visible:outline-brand inline-flex h-10 items-center rounded-full px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {t.row.edit}
                </Link>
                {status === "published" && (
                  <Link
                    href={`/blog/${encodeURIComponent(p.slug)}`}
                    target="_blank"
                    className="border-line text-fg focus-visible:outline-brand inline-flex h-10 items-center rounded-full border px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {t.row.view}
                  </Link>
                )}
                {p.status === "published" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => onUnpublish(p.id)}
                  >
                    {t.row.unpublish}
                  </Button>
                )}
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAskDelete(p.id)}>
                  {t.row.delete}
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
