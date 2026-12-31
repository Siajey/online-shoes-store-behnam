import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/format";
import { formatDateTime } from "../../accounting/labels";
import { healthCopy as t } from "../copy";
import { GROUP_ORDER, OVERALL_VARIANT, PROBE_VARIANT, latencyText, probeLabel } from "../labels";
import type { HealthCheck, HealthReport, ProbeStatus } from "../types";
import { ProbeDetails } from "./probe-details";

type Props = {
  report: HealthReport;
  busy: boolean;
  /** دریافت خودکار اخیر خطا داد و گزارش قبلی نمایش داده می‌شود. */
  failed: boolean;
  onRecheck: () => void;
};

const SUMMARY_KEYS: readonly ProbeStatus[] = ["up", "degraded", "down", "skipped"];

function ProbeCard({ check }: { check: HealthCheck }) {
  return (
    <li className="bg-surface-2 rounded-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-fg font-medium">{probeLabel(check.name)}</h3>
        <span className="flex items-center gap-2">
          {check.critical ? (
            <Badge size="sm" variant="brand">
              {t.critical}
            </Badge>
          ) : null}
          <Badge size="sm" variant={PROBE_VARIANT[check.status]} dot>
            {t.status[check.status] ?? check.status}
          </Badge>
        </span>
      </div>
      <p className="text-fg-muted mt-2 text-sm">
        {t.latency}: {latencyText(check.latencyMs)}
        {check.statusSince ? ` · ${t.since} ${formatDateTime(check.statusSince)}` : ""}
      </p>
      {check.message ? <p className="text-fg-secondary mt-1 text-sm">{check.message}</p> : null}
      <ProbeDetails check={check} />
    </li>
  );
}

export function HealthView({ report, busy, failed, onRecheck }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label={t.title}
        className="bg-surface rounded-card flex flex-wrap items-center justify-between gap-4 p-5"
      >
        <div className="flex flex-col gap-2">
          <Badge variant={OVERALL_VARIANT[report.status]} dot>
            {t.overall[report.status] ?? report.status}
          </Badge>
          <p className="text-fg-secondary text-sm">{t.overallHint[report.status]}</p>
          <p className="text-fg-muted text-xs">
            {t.checkedAt}: {formatDateTime(report.checkedAt)} · {t.autoRefresh}
          </p>
          {failed ? (
            <p role="alert" className="text-danger text-xs">
              {t.loadError}
            </p>
          ) : null}
        </div>
        <Button variant="outline" onClick={onRecheck} loading={busy} disabled={busy}>
          {busy ? t.rechecking : t.recheck}
        </Button>
      </section>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SUMMARY_KEYS.map((key) => (
          <li key={key} className="bg-surface rounded-card p-4 text-center">
            <p className="text-fg text-2xl font-semibold">{toPersianDigits(report.summary[key])}</p>
            <p className="text-fg-muted text-sm">{t.summary[key]}</p>
          </li>
        ))}
      </ul>

      {GROUP_ORDER.map((group) => {
        const checks = report.checks.filter((c) => c.group === group);
        if (checks.length === 0) return null;
        return (
          <section key={group} className="flex flex-col gap-3">
            <h2 className="text-fg-secondary text-sm font-medium">{t.groups[group]}</h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {checks.map((c) => (
                <ProbeCard key={c.name} check={c} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
