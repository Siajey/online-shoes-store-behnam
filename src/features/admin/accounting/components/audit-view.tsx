import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { StateMessage } from "@/components/ui/state-message";
import { accountingCopy as c } from "../copy";
import {
  AUDIT_EVENTS,
  AUDIT_LEVEL,
  AUDIT_LEVELS,
  auditEventLabel,
  formatDateTime,
} from "../labels";
import type { AuditEntry, AuditLevel } from "../types";

const t = c.audit;

export type AuditFilterValues = { level?: AuditLevel; event?: string };

export function AuditFilters({
  values,
  onChange,
}: {
  values: AuditFilterValues;
  onChange: (next: AuditFilterValues) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        label={t.level}
        value={values.level ?? ""}
        placeholder={c.all}
        options={AUDIT_LEVELS.map((l) => ({ value: l, label: AUDIT_LEVEL[l].label }))}
        onChange={(e) =>
          onChange({ ...values, level: (e.target.value || undefined) as AuditLevel | undefined })
        }
      />
      <Select
        label={t.event}
        value={values.event ?? ""}
        placeholder={c.all}
        options={AUDIT_EVENTS.map((ev) => ({ value: ev, label: auditEventLabel(ev) }))}
        onChange={(e) => onChange({ ...values, event: e.target.value || undefined })}
      />
    </div>
  );
}

/** داده‌ی رویداد ساختار ثابت ندارد؛ فقط به‌صورت JSON خوانا نشان داده می‌شود. */
const pretty = (data: unknown): string | null => {
  if (data === null || data === undefined) return null;
  if (typeof data === "object" && Object.keys(data as object).length === 0) return null;
  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return null;
  }
};

export function AuditList({ entries }: { entries: readonly AuditEntry[] }) {
  if (entries.length === 0) return <StateMessage>{t.empty}</StateMessage>;
  return (
    <ul className="flex flex-col gap-3">
      {entries.map((entry) => {
        const lv = AUDIT_LEVEL[entry.level];
        const json = pretty(entry.data);
        return (
          <li key={entry.id} className="rounded-card bg-surface flex flex-col gap-2 p-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={lv.variant} dot size="sm">
                {lv.label}
              </Badge>
              <span className="text-sm font-medium">{auditEventLabel(entry.event)}</span>
              <span className="text-fg-muted text-sm">{formatDateTime(entry.at)}</span>
            </div>
            <p className="text-sm leading-7" dir="auto">
              {entry.summary}
            </p>
            {(entry.agentId || entry.ip) && (
              <p className="text-fg-muted text-xs">
                {entry.agentId && (
                  <span dir="ltr">
                    {t.agent}: {entry.agentId}
                  </span>
                )}
                {entry.agentId && entry.ip && " · "}
                {entry.ip && <span dir="ltr">IP: {entry.ip}</span>}
              </p>
            )}
            {json && (
              <details className="text-sm">
                <summary className="text-fg-secondary cursor-pointer">{t.data}</summary>
                <pre
                  dir="ltr"
                  className="bg-surface-2 mt-2 overflow-x-auto rounded-2xl p-3 text-start text-xs"
                >
                  {json}
                </pre>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
