import { toPersianDigits } from "@/lib/format";
import { formatDateTime } from "../../accounting/labels";
import { healthCopy as t } from "../copy";
import { durationText, isRecord, latencyText, num, probeLabel, str } from "../labels";
import type { HealthCheck } from "../types";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="text-fg">{value}</dd>
    </div>
  );
}

function List({ children }: { children: React.ReactNode }) {
  return <dl className="flex flex-col gap-2">{children}</dl>;
}

function mb(value: unknown): string {
  const n = num(value);
  return n === null ? "—" : `${toPersianDigits(Math.round(n))} ${t.process.mb}`;
}

function ProcessDetails({ d }: { d: Record<string, unknown> }) {
  const p = num(d.eventLoopP99Ms);
  const up = num(d.uptimeSeconds);
  return (
    <List>
      <Row
        label={t.process.eventLoopP99Ms}
        value={p === null ? "—" : `${toPersianDigits(Math.round(p))} ${t.ms}`}
      />
      <Row label={t.process.heapUsedMb} value={mb(d.heapUsedMb)} />
      <Row label={t.process.heapLimitMb} value={mb(d.heapLimitMb)} />
      <Row label={t.process.rssMb} value={mb(d.rssMb)} />
      <Row label={t.process.uptimeSeconds} value={up === null ? "—" : durationText(up)} />
    </List>
  );
}

function CarriersDetails({ d }: { d: Record<string, unknown> }) {
  const entries = Object.entries(d).filter(([, v]) => isRecord(v));
  return (
    <List>
      {entries.map(([name, v]) => {
        const rec = v as Record<string, unknown>;
        const status = str(rec.status);
        const latency = num(rec.latencyMs);
        const error = str(rec.error);
        const text = [
          status ? (t.status[status as keyof typeof t.status] ?? status) : null,
          latency === null ? null : latencyText(latency),
          error ? `${t.carriers.error}: ${error}` : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return <Row key={name} label={name} value={text || "—"} />;
      })}
    </List>
  );
}

function ZibalDetails({ d }: { d: Record<string, unknown> }) {
  const code = num(d.httpStatus);
  return (
    <>
      <List>
        <Row label={t.zibal.httpStatus} value={code === null ? "—" : toPersianDigits(code)} />
      </List>
      <p className="text-fg-muted mt-2 text-xs">{t.zibal.note}</p>
    </>
  );
}

function BreakersDetails({ d }: { d: Record<string, unknown> }) {
  const raw = Array.isArray(d.breakers) ? d.breakers : [];
  const breakers = raw.filter(isRecord);
  if (breakers.length === 0) return <p className="text-fg-muted text-sm">{t.breakers.none}</p>;
  return (
    <List>
      {breakers.map((b, i) => {
        const state = str(b.state) ?? "";
        const label = t.breakers[state as "closed" | "open" | "half-open"] ?? (state || "—");
        return <Row key={str(b.name) ?? i} label={str(b.name) ?? "—"} value={label} />;
      })}
    </List>
  );
}

function AccountingDetails({ d }: { d: Record<string, unknown> }) {
  const agents = (Array.isArray(d.agents) ? d.agents : []).filter(isRecord);
  const age = num(d.dataAgeHours);
  const pending = num(d.jobsPending);
  const attention = num(d.jobsNeedingAttention);
  return (
    <div className="flex flex-col gap-3">
      <List>
        <Row
          label={t.accounting.dataAge}
          value={age === null ? "—" : `${toPersianDigits(Math.round(age))} ${t.accounting.hours}`}
        />
        <Row
          label={t.accounting.jobsPending}
          value={pending === null ? "—" : toPersianDigits(pending)}
        />
        <Row
          label={t.accounting.jobsAttention}
          value={attention === null ? "—" : toPersianDigits(attention)}
        />
      </List>
      <div>
        <h4 className="text-fg-secondary mb-2 text-sm font-medium">{t.accounting.agents}</h4>
        {agents.length === 0 ? (
          <p className="text-fg-muted text-sm">{t.accounting.noAgents}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {agents.map((a, i) => (
              <li key={str(a.name) ?? i} className="bg-surface rounded-xl p-3">
                <p className="text-fg mb-1 text-sm font-medium">{str(a.name) ?? "—"}</p>
                <List>
                  <Row label={t.accounting.online} value={str(a.status) ?? "—"} />
                  <Row label={t.accounting.lastSeen} value={formatDateTime(str(a.lastSeenAt))} />
                  <Row
                    label={t.accounting.reachable}
                    value={a.accountingReachable === true ? t.accounting.yes : t.accounting.no}
                  />
                </List>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/** جزئیات هر پروب بر اساس «name» (نه ترتیب). نام ناشناخته: هیچ جزئیاتی نشان داده نمی‌شود. */
export function ProbeDetails({ check }: { check: HealthCheck }) {
  const d = check.details;
  if (!d) return null;
  let body: React.ReactNode = null;
  switch (check.name) {
    case "process":
      body = <ProcessDetails d={d} />;
      break;
    case "shipping-carriers":
      body = <CarriersDetails d={d} />;
      break;
    case "zibal":
      body = <ZibalDetails d={d} />;
      break;
    case "circuit-breakers":
      body = <BreakersDetails d={d} />;
      break;
    case "accounting-agent":
      body = <AccountingDetails d={d} />;
      break;
    default:
      return null;
  }
  return (
    <details className="mt-3">
      <summary className="text-brand focus-visible:outline-brand cursor-pointer text-sm focus-visible:outline-2">
        {t.details} · {probeLabel(check.name)}
      </summary>
      <div className="bg-surface-2 mt-2 rounded-xl p-3">{body}</div>
    </details>
  );
}
