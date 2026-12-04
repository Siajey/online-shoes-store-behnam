import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { toPersianDigits } from "@/lib/format";
import { adminStoriesCopy as t } from "../copy";
import { formatTehran } from "../time";
import { STORY_STATUSES, type AdminStory, type StoryInput, type StoryStatus } from "../types";
import type { StoryErrors } from "../validation";

const STATUS_VARIANT: Record<StoryStatus, "neutral" | "brand" | "success" | "warning" | "danger"> =
  {
    active: "success",
    scheduled: "warning",
    expired: "neutral",
    hidden: "danger",
  };

export function StatusFilter({
  value,
  onChange,
}: {
  value: StoryStatus | "";
  onChange: (next: StoryStatus | "") => void;
}) {
  return (
    <div className="max-w-xs">
      <Select
        label={t.filterStatus}
        value={value}
        onChange={(e) => onChange(e.target.value as StoryStatus | "")}
        options={[
          { value: "", label: t.all },
          ...STORY_STATUSES.map((s) => ({ value: s, label: t.statuses[s] })),
        ]}
      />
    </div>
  );
}

export type StoryListProps = {
  items: readonly AdminStory[];
  confirmingId: string | null;
  busyId: string | null;
  viewersOpenId: string | null;
  renderViewers: (id: string) => React.ReactNode;
  onEdit: (s: AdminStory) => void;
  onToggleActive: (s: AdminStory) => void;
  onToggleViewers: (id: string) => void;
  onAskDelete: (id: string | null) => void;
  onConfirmDelete: (id: string) => void;
};

export function StoryList({
  items,
  confirmingId,
  busyId,
  viewersOpenId,
  renderViewers,
  onEdit,
  onToggleActive,
  onToggleViewers,
  onAskDelete,
  onConfirmDelete,
}: StoryListProps) {
  if (items.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <ul className="flex flex-col gap-3">
      {items.map((s) => {
        const busy = busyId === s.id;
        return (
          <li key={s.id} className="rounded-card bg-surface flex flex-col gap-3 p-4">
            <div className="flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.imageUrl}
                alt=""
                className="bg-surface-2 h-28 w-20 flex-none rounded-2xl object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{s.title ?? "—"}</span>
                  <Badge size="sm" variant={STATUS_VARIANT[s.status]}>
                    {t.statuses[s.status]}
                  </Badge>
                </div>
                {s.caption && <p className="text-fg-secondary text-sm leading-7">{s.caption}</p>}
                <div className="text-fg-muted flex flex-wrap gap-x-5 gap-y-1 text-xs">
                  <span>
                    {t.row.views}: {toPersianDigits(s.views)}
                  </span>
                  <span>
                    {t.row.likes}: {toPersianDigits(s.likes)}
                  </span>
                  <span>
                    {t.row.position}: {toPersianDigits(s.position)}
                  </span>
                </div>
                <div className="text-fg-muted text-xs leading-6">
                  {t.row.from} {formatTehran(s.startsAt)} {t.row.to} {formatTehran(s.expiresAt)}
                </div>
              </div>
            </div>
            {confirmingId === s.id ? (
              <div role="group" className="flex flex-col gap-3">
                <p className="text-danger text-sm">{t.confirm.delete}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={() => onConfirmDelete(s.id)}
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
                <Button size="sm" variant="secondary" disabled={busy} onClick={() => onEdit(s)}>
                  {t.row.edit}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => onToggleActive(s)}
                >
                  {s.isActive ? t.row.hide : t.row.show}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => onToggleViewers(s.id)}
                >
                  {viewersOpenId === s.id ? t.row.hideViewers : t.row.viewers}
                </Button>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAskDelete(s.id)}>
                  {t.row.delete}
                </Button>
              </div>
            )}
            {viewersOpenId === s.id && renderViewers(s.id)}
          </li>
        );
      })}
    </ul>
  );
}

export type StoryFormProps = {
  editing: AdminStory | null;
  values: StoryInput;
  errors: StoryErrors;
  formError?: string;
  pending: boolean;
  pendingLabel: string;
  image: {
    previewUrl: string | null;
    fileName: string | null;
    problem: string | null;
    onPick: (file: File | null) => void;
  };
  onChange: (values: StoryInput) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

export function StoryForm({
  editing,
  values,
  errors,
  formError,
  pending,
  pendingLabel,
  image,
  onChange,
  onSubmit,
  onCancel,
}: StoryFormProps) {
  const msg = (key: keyof StoryErrors) => (errors[key] ? t.errors[errors[key]!] : undefined);
  const shown = image.previewUrl ?? editing?.imageUrl ?? null;
  return (
    <form
      noValidate
      className="rounded-card bg-surface flex flex-col gap-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3 className="text-lg font-medium">{editing ? t.editTitle : t.addTitle}</h3>

      <div className="flex flex-col gap-2">
        <span className="text-fg-secondary text-sm">{t.fields.image}</span>
        {shown && (
          <figure className="flex flex-col gap-1">
            <figcaption className="text-fg-secondary text-xs">
              {image.previewUrl ? t.fields.imageChosen : t.fields.imageCurrent}
            </figcaption>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={shown}
              alt=""
              className="bg-surface-2 border-line h-48 w-28 rounded-2xl border object-cover"
            />
          </figure>
        )}
        {!editing && (
          <>
            <input
              type="file"
              aria-label={t.fields.image}
              accept="image/jpeg,image/png,image/webp"
              disabled={pending}
              className="text-sm"
              onChange={(e) => {
                image.onPick(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
            {image.fileName && (
              <span dir="ltr" className="text-fg-muted text-start text-xs">
                {image.fileName}
              </span>
            )}
            <p className="text-fg-muted px-2 text-sm">{t.fields.imageHint}</p>
          </>
        )}
        {image.problem && (
          <p role="alert" className="text-danger px-2 text-sm">
            {image.problem}
          </p>
        )}
      </div>

      <Input
        label={t.fields.title}
        value={values.title}
        error={msg("title")}
        onChange={(e) => onChange({ ...values, title: e.target.value })}
      />
      <Input
        label={t.fields.caption}
        value={values.caption}
        error={msg("caption")}
        onChange={(e) => onChange({ ...values, caption: e.target.value })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t.fields.ctaLabel}
          value={values.ctaLabel}
          error={msg("ctaLabel")}
          onChange={(e) => onChange({ ...values, ctaLabel: e.target.value })}
        />
        <Input
          label={t.fields.ctaHref}
          ltr
          hint={t.fields.ctaHint}
          value={values.ctaHref}
          error={msg("ctaHref")}
          onChange={(e) => onChange({ ...values, ctaHref: e.target.value })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t.fields.startsAt}
          type="datetime-local"
          ltr
          value={values.startsAt}
          error={msg("startsAt")}
          onChange={(e) => onChange({ ...values, startsAt: e.target.value })}
        />
        <Input
          label={t.fields.expiresAt}
          type="datetime-local"
          ltr
          value={values.expiresAt}
          error={msg("expiresAt") ?? msg("schedule")}
          hint={t.fields.scheduleHint}
          onChange={(e) => onChange({ ...values, expiresAt: e.target.value })}
        />
      </div>
      <Input
        label={t.fields.position}
        ltr
        inputMode="numeric"
        hint={t.fields.positionHint}
        value={values.position}
        error={msg("position")}
        onChange={(e) => onChange({ ...values, position: e.target.value })}
      />
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          className="accent-brand size-5"
          checked={values.isActive}
          onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
        />
        {t.fields.isActive}
      </label>

      {formError && <StateMessage tone="error">{formError}</StateMessage>}
      <div className="flex gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? pendingLabel : t.save}
        </Button>
        <Button variant="ghost" disabled={pending} onClick={onCancel}>
          {t.cancel}
        </Button>
      </div>
    </form>
  );
}
