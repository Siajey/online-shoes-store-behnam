import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { toPersianDigits } from "@/lib/format";
import { accountingCopy as c } from "../copy";
import {
  CHANGE_KIND,
  CHANGE_KINDS,
  SYNC_STATUS,
  SYNC_TRIGGER,
  describeChange,
  formatDateTime,
} from "../labels";
import type { ChangeKind, SyncChange, SyncDetail, SyncRun } from "../types";
import { Pager } from "./pager";

const t = c.syncs;
const num = (n: number) => toPersianDigits(n);
const card = "rounded-card bg-surface flex flex-col gap-3 p-5";

export function SyncsList({
  runs,
  selectedId,
  onSelect,
}: {
  runs: readonly SyncRun[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  if (runs.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <ul className="flex flex-col gap-3">
      {runs.map((run) => {
        const st = SYNC_STATUS[run.status];
        const open = selectedId === run.id;
        return (
          <li key={run.id} className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={st.variant} dot size="sm">
                  {st.label}
                </Badge>
                <span className="text-fg-secondary text-sm">{SYNC_TRIGGER[run.trigger]}</span>
                <span dir="ltr" className="text-fg-muted text-sm">
                  {run.provider}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                aria-expanded={open}
                onClick={() => onSelect(open ? null : run.id)}
              >
                {open ? t.hide : t.details}
              </Button>
            </div>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-fg-muted">{t.columns.started}</dt>
                <dd>{formatDateTime(run.startedAt)}</dd>
              </div>
              <div>
                <dt className="text-fg-muted">{t.columns.finished}</dt>
                <dd>{run.finishedAt ? formatDateTime(run.finishedAt) : t.inProgress}</dd>
              </div>
              <div>
                <dt className="text-fg-muted">{t.columns.items}</dt>
                <dd>{num(run.itemsReceived)}</dd>
              </div>
            </dl>
            {run.error && (
              <p className="text-danger text-sm leading-7">
                {t.error}:{" "}
                <span dir="ltr" className="break-all">
                  {run.error}
                </span>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const COUNTERS = [
  "created",
  "updated",
  "unchanged",
  "overridden",
  "rejected",
  "deactivated",
] as const;

function Change({ change }: { change: SyncChange }) {
  const k = CHANGE_KIND[change.kind];
  const rows = describeChange(change);
  return (
    <li className="bg-surface-2 flex flex-col gap-2 rounded-2xl p-4">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={k.variant} size="sm">
          {k.label}
        </Badge>
        <span dir="ltr" className="text-sm">
          {change.sku}
        </span>
        <span dir="ltr" className="text-fg-muted text-xs">
          #{change.externalId}
        </span>
      </div>
      <dl className="grid gap-1 text-sm">
        {rows.map((row) => (
          <div key={row.field} className="flex flex-wrap gap-2">
            <dt className="text-fg-muted">{t.fields[row.field]}:</dt>
            <dd>
              {row.from !== undefined && row.to !== undefined && row.from !== row.to
                ? `${row.from}  ←  ${row.to}`
                : (row.to ?? row.from)}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

export type SyncDetailViewProps = {
  detail: SyncDetail;
  kind: ChangeKind | undefined;
  onKind: (kind: ChangeKind | undefined) => void;
  onPage: (page: number) => void;
};

export function SyncDetailView({ detail, kind, onKind, onPage }: SyncDetailViewProps) {
  const { sync, changes } = detail;
  return (
    <section aria-label={t.detailTitle} className={`${card} gap-4`}>
      <h3 className="font-medium">{t.detailTitle}</h3>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {COUNTERS.map((key) => (
          <div key={key} className="bg-surface-2 rounded-2xl p-3 text-center">
            <dd className="text-lg font-medium">{num(sync[key])}</dd>
            <dt className="text-fg-muted text-xs">{t.counters[key]}</dt>
          </div>
        ))}
      </dl>
      {sync.changesTruncated && <p className="text-warn text-sm">{t.truncated}</p>}
      <Select
        label={t.kindFilter}
        value={kind ?? ""}
        placeholder={c.all}
        options={CHANGE_KINDS.map((k) => ({ value: k, label: CHANGE_KIND[k].label }))}
        onChange={(e) => onKind((e.target.value || undefined) as ChangeKind | undefined)}
      />
      {changes.items.length === 0 ? (
        <p className="text-fg-muted py-4 text-center text-sm leading-7">{t.changesEmpty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {changes.items.map((change, i) => (
            <Change key={`${change.externalId}-${i}`} change={change} />
          ))}
        </ul>
      )}
      <Pager
        page={changes.page}
        pageSize={changes.pageSize}
        total={changes.total}
        onPage={onPage}
      />
    </section>
  );
}
