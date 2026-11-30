"use client";

import { useEffect, useMemo, useState } from "react";
import { taxonomyCopy as t } from "../copy";
import { checkImage, type ImageChoice, type ImageKind } from "../image-upload";
import type { ImageSlot } from "./image-field";

/** وضعیت انتخاب یک تصویر در فرم: فایل تازه، یا حذف تصویر فعلی. پیش‌نمایش با blob URL. */
export function useImageChoice(kind: ImageKind) {
  const [file, setFile] = useState<File | null>(null);
  const [removed, setRemoved] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const choice: ImageChoice = { file, removed };

  const slot = (currentUrl: string | null): ImageSlot => ({
    currentUrl,
    removed,
    pending: file && previewUrl ? { name: file.name, previewUrl } : null,
    problem,
    onPick: (next) => {
      if (!next) {
        setFile(null);
        setProblem(null);
        return;
      }
      const found = checkImage(kind, next);
      if (found) {
        setFile(null);
        setProblem(t.images.problems[found]);
        return;
      }
      setProblem(null);
      setFile(next);
      setRemoved(false);
    },
    onClear: () => {
      setFile(null);
      setProblem(null);
    },
    onRemove: () => {
      setFile(null);
      setProblem(null);
      setRemoved(true);
    },
    onUndoRemove: () => setRemoved(false),
  });

  const reset = () => {
    setFile(null);
    setRemoved(false);
    setProblem(null);
  };

  return { choice, slot, reset };
}
