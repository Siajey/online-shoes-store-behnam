"use client";

import { useCallback, useEffect, useState } from "react";
import { isApiRequestError } from "@/lib/api/errors";
import { fetchHealth } from "./api";
import { healthCopy as t } from "./copy";
import type { HealthReport } from "./types";

export type HealthState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; report: HealthReport };

type Request = { id: number; force: boolean };

/**
 * بار اول و هر «interval» میلی‌ثانیه گزارش را با endpoint عادی می‌گیرد؛ `recheck` با refresh=true می‌زند.
 * اگر گزارش قبلی هست و دریافت جدید خطا بدهد، گزارش قبلی می‌ماند و فقط `failed` روشن می‌شود.
 */
export function useHealth(interval = 60_000) {
  const [request, setRequest] = useState<Request>({ id: 0, force: false });
  const [report, setReport] = useState<HealthReport | null>(null);
  const [error, setError] = useState<{ id: number; message: string } | null>(null);
  const [doneId, setDoneId] = useState(-1);

  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(request.force, controller.signal)
      .then((data) => {
        setReport(data);
        setError(null);
        setDoneId(request.id);
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setError({
          id: request.id,
          message: isApiRequestError(e) && e.message ? e.message : t.loadError,
        });
        setDoneId(request.id);
      });
    return () => controller.abort();
  }, [request]);

  useEffect(() => {
    const timer = setInterval(() => setRequest((r) => ({ id: r.id + 1, force: false })), interval);
    return () => clearInterval(timer);
  }, [interval]);

  const recheck = useCallback(() => setRequest((r) => ({ id: r.id + 1, force: true })), []);
  const retry = useCallback(() => setRequest((r) => ({ id: r.id + 1, force: false })), []);

  const busy = doneId !== request.id;
  let state: HealthState;
  if (report) state = { status: "ready", report };
  else if (error) state = { status: "error", message: error.message };
  else state = { status: "loading" };

  return { state, busy, failed: report !== null && error !== null, recheck, retry };
}
