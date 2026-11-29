"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { getAdminHero, removeHeroImage, updateHero, uploadHeroImage } from "../api";
import { adminSettingsCopy as t } from "../copy";
import { heroErrorMessage } from "../errors";
import type { HeroSettings } from "../types";
import { buildHeroUpdate, isAltTooLong, validateHeroFile, type HeroFileError } from "../validation";
import { HeroSettingsView, type HeroSettingsViewProps } from "./hero-settings-view";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; hero: HeroSettings };

const FILE_MESSAGES: Record<HeroFileError, string> = {
  type: t.errors.fileType,
  size: t.errors.fileSize,
  empty: t.errors.fileEmpty,
};

/** صفحه‌ی تنظیمات سایت: تصویر hero صفحه‌ی اصلی. تصویر ذخیره‌شده تا موفقیت کامل ذخیره، دیده می‌ماند. */
export function HeroSettingsContent() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [altDraft, setAltDraft] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [message, setMessage] = useState<HeroSettingsViewProps["message"]>(null);

  useEffect(() => {
    let cancelled = false;
    getAdminHero()
      .then((hero) => {
        if (!cancelled) setState({ status: "ready", hero });
      })
      .catch((e: unknown) => {
        if (!cancelled) setState({ status: "error", message: heroErrorMessage(e, t.loadError) });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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

  const { hero } = state;
  const altText = altDraft ?? hero.altText ?? "";
  const altTooLong = isAltTooLong(altText);
  const hasChange =
    file !== null || buildHeroUpdate({ savedAlt: hero.altText, altInput: altText }) !== null;

  function pickFile(next: File | null) {
    setMessage(null);
    if (!next) {
      setFile(null);
      setFileError(null);
      return;
    }
    const problem = validateHeroFile(next);
    if (problem) {
      setFile(null);
      setFileError(FILE_MESSAGES[problem]);
      return;
    }
    setFileError(null);
    setFile(next);
  }

  async function save() {
    if (altTooLong) return;
    setSaving(true);
    setMessage(null);
    try {
      // اول آپلود مستقیم؛ فقط بعد از موفقیتش hero ذخیره می‌شود.
      const imageKey = file ? await uploadHeroImage(file) : undefined;
      const body = buildHeroUpdate({ savedAlt: hero.altText, altInput: altText, imageKey });
      if (!body) {
        setMessage({ tone: "ok", text: t.nothingToSave });
        return;
      }
      const next = await updateHero(body);
      setState({ status: "ready", hero: next });
      setFile(null);
      setAltDraft(null);
      setMessage({ tone: "ok", text: t.saved });
    } catch (e) {
      setMessage({ tone: "error", text: heroErrorMessage(e) });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setRemoving(true);
    setMessage(null);
    try {
      const next = await removeHeroImage();
      setState({ status: "ready", hero: next });
      setFile(null);
      setAltDraft(null);
      setConfirmingRemove(false);
      setMessage({ tone: "ok", text: t.removed });
    } catch (e) {
      setMessage({ tone: "error", text: heroErrorMessage(e, t.errors.removeFailed) });
    } finally {
      setRemoving(false);
    }
  }

  return (
    <HeroSettingsView
      hero={hero}
      altText={altText}
      pending={file && previewUrl ? { name: file.name, previewUrl } : null}
      fileError={fileError}
      altError={altTooLong ? t.errors.altLong : null}
      message={message}
      canSave={hasChange && !altTooLong}
      saving={saving}
      removing={removing}
      confirmingRemove={confirmingRemove}
      onAltChange={(v) => {
        setAltDraft(v);
        setMessage(null);
      }}
      onPickFile={pickFile}
      onClearFile={() => pickFile(null)}
      onSave={() => void save()}
      onAskRemove={() => setConfirmingRemove(true)}
      onAbortRemove={() => setConfirmingRemove(false)}
      onConfirmRemove={() => void remove()}
    />
  );
}
