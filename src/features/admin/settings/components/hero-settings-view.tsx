import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminSettingsCopy as t } from "../copy";
import { HERO_ALT_MAX, HERO_IMAGE_TYPES } from "../validation";
import type { HeroSettings } from "../types";

export type HeroSettingsViewProps = {
  hero: HeroSettings;
  altText: string;
  /** تصویر انتخاب‌شده و هنوز ذخیره‌نشده */
  pending: { name: string; previewUrl: string } | null;
  fileError: string | null;
  altError: string | null;
  message: { tone: "ok" | "error"; text: string } | null;
  canSave: boolean;
  saving: boolean;
  removing: boolean;
  confirmingRemove: boolean;
  onAltChange: (value: string) => void;
  onPickFile: (file: File | null) => void;
  onClearFile: () => void;
  onSave: () => void;
  onAskRemove: () => void;
  onAbortRemove: () => void;
  onConfirmRemove: () => void;
};

const Preview = ({ src, label }: { src: string; label: string }) => (
  <figure className="flex flex-col gap-2">
    <figcaption className="text-fg-secondary text-sm">{label}</figcaption>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={src}
      alt=""
      className="bg-surface-2 border-line aspect-[1600/1160] max-h-72 w-full max-w-md rounded-2xl border object-cover"
    />
  </figure>
);

export function HeroSettingsView(p: HeroSettingsViewProps) {
  const busy = p.saving || p.removing;
  return (
    <section className="rounded-card bg-surface flex max-w-3xl flex-col gap-5 p-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">{t.heroTitle}</h2>
        <p className="text-fg-secondary text-sm leading-7">{t.heroHelp}</p>
      </div>

      <div className="flex flex-wrap gap-6">
        {p.hero.imageUrl ? (
          <Preview src={p.hero.imageUrl} label={t.current} />
        ) : (
          <p className="text-fg-muted text-sm">{t.none}</p>
        )}
        {p.pending && <Preview src={p.pending.previewUrl} label={t.chosen} />}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-fg-secondary text-sm" htmlFor="hero-file">
          {t.chooseFile}
        </label>
        <input
          id="hero-file"
          type="file"
          accept={HERO_IMAGE_TYPES.join(",")}
          disabled={busy}
          onChange={(e) => p.onPickFile(e.target.files?.[0] ?? null)}
          className="text-sm"
        />
        {p.pending && (
          <div className="flex items-center gap-3 text-sm">
            <span dir="ltr" className="text-fg-muted">
              {p.pending.name}
            </span>
            <Button type="button" size="sm" variant="ghost" onClick={p.onClearFile} disabled={busy}>
              {t.clearFile}
            </Button>
          </div>
        )}
        {p.fileError && (
          <p role="alert" className="text-danger text-sm">
            {p.fileError}
          </p>
        )}
      </div>

      <Input
        label={t.altLabel}
        value={p.altText}
        maxLength={HERO_ALT_MAX + 50}
        onChange={(e) => p.onAltChange(e.target.value)}
        error={p.altError ?? undefined}
        hint={t.altHint}
        disabled={busy}
      />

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
        {p.hero.imageUrl &&
          (p.confirmingRemove ? (
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span>{t.removeConfirm}</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={p.onConfirmRemove}
                disabled={busy}
              >
                {p.removing ? t.removing : t.removeYes}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={p.onAbortRemove}
                disabled={busy}
              >
                {t.removeNo}
              </Button>
            </span>
          ) : (
            <Button type="button" variant="outline" onClick={p.onAskRemove} disabled={busy}>
              {t.remove}
            </Button>
          ))}
      </div>
    </section>
  );
}
