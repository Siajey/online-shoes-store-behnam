import { useId } from "react";
import { Button } from "@/components/ui/button";
import { taxonomyCopy as t } from "../copy";
import { IMAGE_POLICIES, type ImageKind } from "../image-upload";

/** وضعیت و رویدادهای یک فیلد تصویر؛ منطق در useImageChoice است. */
export type ImageSlot = {
  currentUrl: string | null;
  removed: boolean;
  pending: { name: string; previewUrl: string } | null;
  problem: string | null;
  onPick: (file: File | null) => void;
  onClear: () => void;
  onRemove: () => void;
  onUndoRemove: () => void;
};

const Preview = ({ src, caption, contain }: { src: string; caption: string; contain: boolean }) => (
  <figure className="flex flex-col gap-1">
    <figcaption className="text-fg-secondary text-xs">{caption}</figcaption>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={src}
      alt=""
      className={`bg-surface-2 border-line h-28 w-44 rounded-2xl border ${
        contain ? "object-contain p-2" : "object-cover"
      }`}
    />
  </figure>
);

/** انتخاب، پیش‌نمایش و حذف یک تصویر. نوع و حجم قبل از آپلود بررسی می‌شود. */
export function ImageField({
  kind,
  slot: s,
  disabled,
}: {
  kind: ImageKind;
  slot: ImageSlot;
  disabled?: boolean;
}) {
  const id = useId();
  const c = t.images[kind];
  const contain = kind === "brand_logo";
  const hasCurrent = Boolean(s.currentUrl) && !s.removed;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-fg-secondary text-sm">
        {c.label}
      </label>
      <div className="flex flex-wrap gap-4">
        {hasCurrent && s.currentUrl && !s.pending && (
          <Preview src={s.currentUrl} caption={t.images.current} contain={contain} />
        )}
        {s.pending && (
          <Preview src={s.pending.previewUrl} caption={t.images.chosen} contain={contain} />
        )}
        {!hasCurrent && !s.pending && (
          <p className="text-fg-muted text-sm">
            {s.removed ? t.images.removedNote : t.images.none}
          </p>
        )}
      </div>
      <input
        id={id}
        type="file"
        accept={IMAGE_POLICIES[kind].types.join(",")}
        disabled={disabled}
        onChange={(e) => {
          s.onPick(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
        className="text-sm"
      />
      <div className="flex flex-wrap items-center gap-2">
        {s.pending && (
          <>
            <span dir="ltr" className="text-fg-muted text-xs">
              {s.pending.name}
            </span>
            <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={s.onClear}>
              {t.images.clear}
            </Button>
          </>
        )}
        {hasCurrent && !s.pending && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={s.onRemove}
          >
            {t.images.remove}
          </Button>
        )}
        {s.removed && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={s.onUndoRemove}
          >
            {t.images.undo}
          </Button>
        )}
      </div>
      <p className="text-fg-muted px-2 text-sm">{c.hint}</p>
      {s.problem && (
        <p role="alert" className="text-danger px-2 text-sm">
          {s.problem}
        </p>
      )}
    </div>
  );
}
