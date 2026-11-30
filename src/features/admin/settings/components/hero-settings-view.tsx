import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminSettingsCopy as t } from "../copy";
import type { SlideDraft, TextField } from "../types";
import {
  HERO_IMAGE_TYPES,
  HERO_MAX_SLIDES,
  HERO_MIN_SLIDES,
  type SlideErrorCode,
  type SlideErrors,
} from "../validation";

export type HeroSettingsViewProps = {
  slides: readonly SlideDraft[];
  /** خطای هر اسلاید (هم‌اندیس slides)؛ فقط بعد از تلاش برای ذخیره پر می‌شود. */
  errors: readonly SlideErrors[];
  /** خطای فایل انتخاب‌شده، با uid اسلاید */
  fileErrors: Readonly<Record<string, string>>;
  countError: string | null;
  message: { tone: "ok" | "error"; text: string } | null;
  canSave: boolean;
  saving: boolean;
  resetting: boolean;
  /** سرور اسلاید ذخیره‌شده دارد (برای نمایش دکمه‌ی بازگشت به پیش‌فرض) */
  hasSaved: boolean;
  confirmingReset: boolean;
  onField: (index: number, field: TextField, value: string) => void;
  onPickFile: (index: number, file: File | null) => void;
  onRemove: (index: number) => void;
  onMove: (index: number, delta: number) => void;
  onAdd: () => void;
  onSave: () => void;
  onAskReset: () => void;
  onAbortReset: () => void;
  onConfirmReset: () => void;
};

const fieldMessage = (code: SlideErrorCode | undefined) => (code ? t.fieldErrors[code] : undefined);

function SlideCard({
  p,
  slide,
  index,
  errors,
}: {
  p: HeroSettingsViewProps;
  slide: SlideDraft;
  index: number;
  errors: SlideErrors;
}) {
  const busy = p.saving || p.resetting;
  const src = slide.previewUrl ?? slide.imageUrl;
  const fileId = `hero-file-${slide.uid}`;
  const text = (field: TextField, extra: { ltr?: boolean; hint?: string } = {}) => (
    <Input
      label={t.fields[field]}
      value={slide[field]}
      ltr={extra.ltr}
      hint={extra.hint}
      error={fieldMessage(errors[field])}
      disabled={busy}
      onChange={(e) => p.onField(index, field, e.target.value)}
    />
  );
  return (
    <li className="bg-surface-2 flex flex-col gap-4 rounded-2xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">{t.slideLabel(index + 1)}</h3>
        <div className="flex flex-wrap gap-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={busy || index === 0}
            onClick={() => p.onMove(index, -1)}
          >
            {t.moveUp}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={busy || index === p.slides.length - 1}
            onClick={() => p.onMove(index, 1)}
          >
            {t.moveDown}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => p.onRemove(index)}
          >
            {t.remove}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={fileId} className="text-fg-secondary text-sm">
          {t.imageLabel}
        </label>
        {src ? (
          <figure className="flex flex-col gap-1">
            {slide.previewUrl && (
              <figcaption className="text-fg-secondary text-xs">{t.pendingImage}</figcaption>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              className="bg-surface border-line aspect-[1600/1160] max-h-60 w-full max-w-sm rounded-2xl border object-cover"
            />
          </figure>
        ) : (
          <p className="text-fg-muted text-sm">{t.noImage}</p>
        )}
        <input
          id={fileId}
          type="file"
          accept={HERO_IMAGE_TYPES.join(",")}
          disabled={busy}
          onChange={(e) => {
            p.onPickFile(index, e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
          className="text-sm"
        />
        {(p.fileErrors[slide.uid] || errors.image) && (
          <p role="alert" className="text-danger text-sm">
            {p.fileErrors[slide.uid] ?? t.fieldErrors.imageRequired}
          </p>
        )}
      </div>

      {text("title")}
      {text("subtitle")}
      {text("altText", { hint: t.hints.altText })}
      <div className="grid gap-4 sm:grid-cols-2">
        {text("ctaLabel")}
        {text("ctaHref", { ltr: true, hint: t.hints.ctaHref })}
      </div>
    </li>
  );
}

export function HeroSettingsView(p: HeroSettingsViewProps) {
  const busy = p.saving || p.resetting;
  return (
    <section className="rounded-card bg-surface flex max-w-3xl flex-col gap-5 p-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">{t.heroTitle}</h2>
        <p className="text-fg-secondary text-sm leading-7">{t.heroHelp}</p>
      </div>

      {p.slides.length === 0 ? (
        <p className="text-fg-muted text-sm">{t.empty}</p>
      ) : (
        <>
          <p className="text-fg-secondary text-sm">
            {t.countHint(p.slides.length, HERO_MIN_SLIDES, HERO_MAX_SLIDES)}
          </p>
          <ol className="flex flex-col gap-4">
            {p.slides.map((slide, i) => (
              <SlideCard key={slide.uid} p={p} slide={slide} index={i} errors={p.errors[i] ?? {}} />
            ))}
          </ol>
        </>
      )}

      <div>
        <Button
          type="button"
          variant="secondary"
          disabled={busy || p.slides.length >= HERO_MAX_SLIDES}
          onClick={p.onAdd}
        >
          {t.add}
        </Button>
      </div>

      {p.countError && (
        <p role="alert" className="text-danger text-sm">
          {p.countError}
        </p>
      )}
      {p.message && (
        <p
          role={p.message.tone === "error" ? "alert" : "status"}
          className={`${p.message.tone === "error" ? "text-danger" : "text-ok"} text-sm`}
        >
          {p.message.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={p.onSave} disabled={!p.canSave || busy}>
          {p.saving ? t.saving : t.save}
        </Button>
        {p.hasSaved &&
          (p.confirmingReset ? (
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span>{t.resetConfirm}</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={p.onConfirmReset}
                disabled={busy}
              >
                {p.resetting ? t.resetting : t.resetYes}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={p.onAbortReset}
                disabled={busy}
              >
                {t.resetNo}
              </Button>
            </span>
          ) : (
            <Button type="button" variant="outline" onClick={p.onAskReset} disabled={busy}>
              {t.reset}
            </Button>
          ))}
      </div>
    </section>
  );
}
