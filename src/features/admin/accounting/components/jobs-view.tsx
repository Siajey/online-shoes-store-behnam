import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { toPersianDigits } from "@/lib/format";
import { accountingCopy as c } from "../copy";
import { JOB_STATUS, JOB_STATUSES, JOB_TYPES, formatDateTime, jobTypeLabel } from "../labels";
import type { Job, JobStatus } from "../types";

const t = c.jobs;

export type JobFilterValues = { status?: JobStatus; type?: string; orderId: string };

export function JobFilters({
  values,
  orderIdError,
  onChange,
}: {
  values: JobFilterValues;
  orderIdError?: string;
  onChange: (next: JobFilterValues) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Select
        label={t.status}
        value={values.status ?? ""}
        placeholder={c.all}
        options={JOB_STATUSES.map((s) => ({ value: s, label: JOB_STATUS[s].label }))}
        onChange={(e) =>
          onChange({ ...values, status: (e.target.value || undefined) as JobStatus | undefined })
        }
      />
      <Select
        label={t.type}
        value={values.type ?? ""}
        placeholder={c.all}
        options={JOB_TYPES.map((ty) => ({ value: ty, label: jobTypeLabel(ty) }))}
        onChange={(e) => onChange({ ...values, type: e.target.value || undefined })}
      />
      <Input
        label={t.orderId}
        ltr
        value={values.orderId}
        error={orderIdError}
        onChange={(e) => onChange({ ...values, orderId: e.target.value })}
      />
    </div>
  );
}

/** payload و result به نوع کار بستگی دارند؛ فقط JSON خوانا نشان داده می‌شود. */
const pretty = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "object" && Object.keys(value as object).length === 0) return null;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return null;
  }
};

function Json({ title, value }: { title: string; value: unknown }) {
  const json = pretty(value);
  if (!json) return null;
  return (
    <details className="text-sm">
      <summary className="text-fg-secondary cursor-pointer">{title}</summary>
      <pre
        dir="ltr"
        className="bg-surface-2 mt-2 overflow-x-auto rounded-2xl p-3 text-start text-xs"
      >
        {json}
      </pre>
    </details>
  );
}

export type JobsListProps = {
  jobs: readonly Job[];
  busyId: string | null;
  resolvingId: string | null;
  note: string;
  noteError?: string;
  error?: string;
  onRetry: (id: string) => void;
  onAskResolve: (id: string) => void;
  onCancelResolve: () => void;
  onNote: (value: string) => void;
  onResolve: (id: string) => void;
};

export function JobsList({
  jobs,
  busyId,
  resolvingId,
  note,
  noteError,
  error,
  onRetry,
  onAskResolve,
  onCancelResolve,
  onNote,
  onResolve,
}: JobsListProps) {
  if (jobs.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {jobs.map((job) => {
          const st = JOB_STATUS[job.status];
          const manual =
            job.status === "completed" &&
            typeof job.result === "object" &&
            job.result !== null &&
            (job.result as { resolvedManually?: unknown }).resolvedManually === true;
          return (
            <li key={job.id} className="rounded-card bg-surface flex flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant={st.variant} dot size="sm">
                    {st.label}
                  </Badge>
                  <span className="font-medium">{jobTypeLabel(job.type)}</span>
                  {manual && <Badge size="sm">{t.resolvedManually}</Badge>}
                  <span className="text-fg-muted text-sm">
                    {t.attempts(toPersianDigits(job.attempts), toPersianDigits(job.maxAttempts))}
                  </span>
                </div>
                {job.status === "needs_attention" && resolvingId !== job.id && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={busyId === job.id}
                      onClick={() => onRetry(job.id)}
                    >
                      {t.retry}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onAskResolve(job.id)}>
                      {t.resolve}
                    </Button>
                  </div>
                )}
              </div>
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-fg-muted">{t.created}</dt>
                  <dd>{formatDateTime(job.createdAt)}</dd>
                </div>
                {job.completedAt ? (
                  <div>
                    <dt className="text-fg-muted">{t.completed}</dt>
                    <dd>{formatDateTime(job.completedAt)}</dd>
                  </div>
                ) : job.status !== "completed" ? (
                  <div>
                    <dt className="text-fg-muted">{t.nextAttempt}</dt>
                    <dd>{formatDateTime(job.nextAttemptAt)}</dd>
                  </div>
                ) : null}
                {job.orderId && (
                  <div>
                    <dt className="text-fg-muted">{t.order}</dt>
                    <dd>
                      <Link
                        href={`/admin/orders/${encodeURIComponent(job.orderId)}`}
                        className="text-brand underline"
                      >
                        <span dir="ltr">{job.orderId.slice(0, 8)}…</span>
                      </Link>
                    </dd>
                  </div>
                )}
              </dl>
              {job.lastError && (
                <p className="text-danger text-sm leading-7">
                  {t.lastError}:{" "}
                  <span dir="ltr" className="break-all">
                    {job.lastError}
                  </span>
                </p>
              )}
              <Json title={t.payload} value={job.payload} />
              <Json title={t.result} value={job.result} />
              {resolvingId === job.id && (
                <form
                  noValidate
                  className="bg-surface-2 flex flex-col gap-3 rounded-2xl p-4"
                  aria-label={t.resolveTitle}
                  onSubmit={(e) => {
                    e.preventDefault();
                    onResolve(job.id);
                  }}
                >
                  <p className="text-sm font-medium">{t.resolveTitle}</p>
                  <Input
                    label={t.note}
                    hint={t.noteHint}
                    value={note}
                    error={noteError}
                    onChange={(e) => onNote(e.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" size="sm" loading={busyId === job.id}>
                      {t.confirmResolve}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={onCancelResolve}>
                      {t.cancel}
                    </Button>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
