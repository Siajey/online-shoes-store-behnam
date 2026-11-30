"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { getAdminSlides, resetHero, saveHeroSlides, uploadHeroImage } from "../api";
import { adminSettingsCopy as t } from "../copy";
import { heroErrorMessage } from "../errors";
import type { HeroSlideAdmin, SlideDraft, TextField } from "../types";
import {
  buildPayload,
  draftsChanged,
  emptyDraft,
  HERO_MAX_SLIDES,
  moveItem,
  toDraft,
  validateHeroFile,
  validateSlides,
  type HeroFileError,
} from "../validation";
import { HeroSettingsView, type HeroSettingsViewProps } from "./hero-settings-view";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; slides: HeroSlideAdmin[] };

const FILE_MESSAGES: Record<HeroFileError, string> = {
  type: t.errors.fileType,
  size: t.errors.fileSize,
  empty: t.errors.fileEmpty,
};

/**
 * صفحه‌ی تنظیمات سایت: اسلایدر صفحه‌ی اصلی (۳ تا ۱۰ اسلاید).
 * همه‌ی تغییرها در پیش‌نویس محلی می‌ماند و با یک PUT ذخیره می‌شود؛ اول آپلود تصویرهای جدید.
 */
export function HeroSettingsContent() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [drafts, setDrafts] = useState<SlideDraft[] | null>(null);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [message, setMessage] = useState<HeroSettingsViewProps["message"]>(null);
  const previews = useRef(new Set<string>());

  useEffect(() => {
    let cancelled = false;
    getAdminSlides()
      .then((slides) => {
        if (!cancelled) setState({ status: "ready", slides });
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: "error", message: heroErrorMessage(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const saved = state.status === "ready" ? state.slides : null;
  const savedDrafts = useMemo(() => (saved ?? []).map(toDraft), [saved]);

  if (state.status === "loading") {
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">{t.loading}</span>
        <div
          aria-hidden="true"
          className="rounded-card bg-surface h-40 animate-pulse motion-reduce:animate-none"
        />
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <StateMessage tone="error">
        <p>{state.message}</p>
        <Button
          className="mt-4"
          variant="secondary"
          onClick={() => {
            setState({ status: "loading" });
            setReloadKey((k) => k + 1);
          }}
        >
          {t.retry}
        </Button>
      </StateMessage>
    );
  }

  const list = drafts ?? savedDrafts;
  const validation = validateSlides(list);
  const changed = draftsChanged(state.slides, list);

  const revoke = (url: string | null) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    previews.current.delete(url);
  };
  const edit = (next: SlideDraft[]) => {
    setDrafts(next);
    setMessage(null);
  };

  function setField(index: number, field: TextField, value: string) {
    edit(list.map((d, i) => (i === index ? { ...d, [field]: value } : d)));
  }

  function pickFile(index: number, file: File | null) {
    const target = list[index];
    if (!file || !target) return;
    const problem = validateHeroFile(file);
    if (problem) {
      setFileErrors((e) => ({ ...e, [target.uid]: FILE_MESSAGES[problem] }));
      return;
    }
    setFileErrors(({ [target.uid]: _drop, ...rest }) => rest);
    revoke(target.previewUrl);
    const previewUrl = URL.createObjectURL(file);
    previews.current.add(previewUrl);
    edit(list.map((d, i) => (i === index ? { ...d, file, previewUrl, imageKey: null } : d)));
  }

  function removeSlide(index: number) {
    revoke(list[index]?.previewUrl ?? null);
    edit(list.filter((_, i) => i !== index));
  }

  function addSlide() {
    if (list.length >= HERO_MAX_SLIDES) return;
    edit([...list, emptyDraft(crypto.randomUUID())]);
  }

  function clearDrafts() {
    previews.current.forEach((u) => URL.revokeObjectURL(u));
    previews.current.clear();
    setDrafts(null);
    setFileErrors({});
    setShowErrors(false);
  }

  async function save() {
    if (!validation.ok) {
      setShowErrors(true);
      setMessage({ tone: "error", text: t.fixErrors });
      return;
    }
    if (!changed) {
      setMessage({ tone: "ok", text: t.nothingToSave });
      return;
    }
    setSaving(true);
    setMessage(null);
    const working = [...list];
    try {
      // اول آپلود تصویرهای جدید (یکی‌یکی)؛ hero فقط بعد از موفقیت همه ذخیره می‌شود.
      for (let i = 0; i < working.length; i++) {
        const d = working[i];
        if (d.file) working[i] = { ...d, imageKey: await uploadHeroImage(d.file), file: null };
      }
      const next = await saveHeroSlides(buildPayload(working));
      clearDrafts();
      setState({ status: "ready", slides: next });
      setMessage({ tone: "ok", text: t.saved });
    } catch (e) {
      // کلید آپلودهای موفق می‌ماند تا تلاش دوباره همان‌ها را دوباره آپلود نکند.
      setDrafts(working);
      setMessage({ tone: "error", text: heroErrorMessage(e) });
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    setResetting(true);
    setMessage(null);
    try {
      const next = await resetHero();
      clearDrafts();
      setState({ status: "ready", slides: next });
      setConfirmingReset(false);
      setMessage({ tone: "ok", text: t.resetDone });
    } catch (e) {
      setMessage({ tone: "error", text: heroErrorMessage(e, t.errors.resetFailed) });
    } finally {
      setResetting(false);
    }
  }

  return (
    <HeroSettingsView
      slides={list}
      errors={showErrors ? validation.slides : []}
      fileErrors={fileErrors}
      countError={list.length > 0 && validation.count ? t.countErrors[validation.count] : null}
      message={message}
      canSave={changed}
      saving={saving}
      resetting={resetting}
      hasSaved={state.slides.length > 0}
      confirmingReset={confirmingReset}
      onField={setField}
      onPickFile={pickFile}
      onRemove={removeSlide}
      onMove={(i, delta) => edit(moveItem(list, i, delta))}
      onAdd={addSlide}
      onSave={() => void save()}
      onAskReset={() => setConfirmingReset(true)}
      onAbortReset={() => setConfirmingReset(false)}
      onConfirmReset={() => void reset()}
    />
  );
}
