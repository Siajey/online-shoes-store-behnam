"use client";

import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { enqueuePing, enqueueReferenceData, fetchJobs, resolveJob, retryJob } from "../api";
import { accountingCopy as c } from "../copy";
import { accountingError } from "../errors";
import { useLoad } from "../use-load";
import { isUuid, validateNote } from "../validation";
import { JobFilters, JobsList, type JobFilterValues } from "./jobs-view";
import { LoadStatus, Pager } from "./pager";

const t = c.jobs;
const PAGE_SIZE = 20;

export function JobsContent() {
  const [filters, setFilters] = useState<JobFilterValues>({ orderId: "" });
  const [page, setPage] = useState(1);
  const orderId = filters.orderId.trim();
  const orderIdInvalid = orderId !== "" && !isUuid(orderId);

  // شناسه‌ی نامعتبر به API نمی‌رود؛ تا اصلاح، همان نتیجه‌ی بدون فیلتر سفارش می‌ماند.
  const params = useMemo(
    () => ({
      status: filters.status,
      type: filters.type,
      orderId: orderIdInvalid ? "" : orderId,
      page,
    }),
    [filters.status, filters.type, orderId, orderIdInvalid, page],
  );
  const { state, reload } = useLoad(
    params,
    useCallback(
      (p: typeof params, signal: AbortSignal) =>
        fetchJobs({ ...p, orderId: p.orderId || undefined, pageSize: PAGE_SIZE }, signal),
      [],
    ),
  );

  const [busyId, setBusyId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [enqueuing, setEnqueuing] = useState(false);

  async function enqueue(kind: "ping" | "reference") {
    setEnqueuing(true);
    setError(undefined);
    setNotice(undefined);
    try {
      await (kind === "ping" ? enqueuePing() : enqueueReferenceData());
      setNotice(t.enqueued);
      reload();
    } catch (e) {
      setError(accountingError(e, c.actionError));
    } finally {
      setEnqueuing(false);
    }
  }

  async function retry(id: string) {
    setBusyId(id);
    setError(undefined);
    try {
      await retryJob(id);
      reload();
    } catch (e) {
      setError(accountingError(e, c.actionError));
      reload();
    } finally {
      setBusyId(null);
    }
  }

  async function resolve(id: string) {
    const result = validateNote(note);
    if (!result.ok) {
      setNoteError(result.error === "required" ? t.noteRequired : t.noteTooLong);
      return;
    }
    setNoteError(undefined);
    setBusyId(id);
    setError(undefined);
    try {
      await resolveJob(id, result.value);
      setResolvingId(null);
      setNote("");
      reload();
    } catch (e) {
      setError(accountingError(e, c.actionError));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={enqueuing}
          onClick={() => void enqueue("ping")}
        >
          {t.ping}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={enqueuing}
          onClick={() => void enqueue("reference")}
        >
          {t.referenceData}
        </Button>
      </div>
      {notice && (
        <p role="status" className="text-ok text-sm">
          {notice}
        </p>
      )}
      <JobFilters
        values={filters}
        orderIdError={orderIdInvalid ? t.orderIdError : undefined}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />
      {state.status !== "ready" ? (
        <LoadStatus state={state} onRetry={reload} />
      ) : (
        <div className="flex flex-col gap-4" aria-busy={state.refreshing}>
          <JobsList
            jobs={state.data.items}
            busyId={busyId}
            resolvingId={resolvingId}
            note={note}
            noteError={noteError}
            error={error}
            onRetry={(id) => void retry(id)}
            onAskResolve={(id) => {
              setResolvingId(id);
              setNote("");
              setNoteError(undefined);
            }}
            onCancelResolve={() => setResolvingId(null)}
            onNote={setNote}
            onResolve={(id) => void resolve(id)}
          />
          <Pager
            page={page}
            pageSize={state.data.pageSize}
            total={state.data.total}
            onPage={setPage}
          />
        </div>
      )}
    </div>
  );
}
