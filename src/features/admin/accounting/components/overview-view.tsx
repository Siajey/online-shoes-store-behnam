import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toPersianDigits } from "@/lib/format";
import { accountingCopy as c } from "../copy";
import {
  AGENT_STATUS,
  JOB_STATUS,
  JOB_STATUSES,
  SYNC_STATUS,
  ageText,
  ageVariant,
  formatDateTime,
} from "../labels";
import type { AgentErrors } from "../validation";
import type { AccountingStatus, Agent } from "../types";

const t = c.overview;
const card = "rounded-card bg-surface flex flex-col gap-3 p-5";
const num = (n: number) => toPersianDigits(n);

function Stat({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={card}>
      <h3 className="text-fg-secondary text-sm">{title}</h3>
      {children}
    </div>
  );
}

export function SummaryCards({
  status,
  onOpenJobs,
}: {
  status: AccountingStatus;
  onOpenJobs: () => void;
}) {
  const active = status.agents.filter((a) => a.isActive);
  const online = active.filter((a) => a.status === "online").length;
  const { lastSync, lastCompletedSync } = status;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Stat title={t.agents}>
        <p className="text-lg font-medium">{t.onlineOf(num(online), num(active.length))}</p>
      </Stat>
      <Stat title={t.lastSync}>
        {lastSync ? (
          <>
            <Badge variant={SYNC_STATUS[lastSync.status].variant} className="w-fit">
              {SYNC_STATUS[lastSync.status].label}
            </Badge>
            <p className="text-fg-muted text-sm">{formatDateTime(lastSync.startedAt)}</p>
          </>
        ) : (
          <p className="text-fg-muted text-sm">{t.noSync}</p>
        )}
      </Stat>
      <Stat title={t.dataAge}>
        {status.dataAgeSeconds === null ? (
          <p className="text-fg-muted text-sm">{t.noData}</p>
        ) : (
          <>
            <Badge variant={ageVariant(status.dataAgeSeconds)} className="w-fit">
              {ageText(status.dataAgeSeconds)}
            </Badge>
            <p className="text-fg-muted text-sm">
              {t.lastCompleted}: {formatDateTime(lastCompletedSync?.finishedAt)}
            </p>
          </>
        )}
      </Stat>
      <Stat title={t.jobs}>
        <ul className="flex flex-wrap gap-2">
          {JOB_STATUSES.map((s) => (
            <li key={s}>
              <Badge
                variant={status.jobs[s] > 0 && s === "needs_attention" ? "danger" : "neutral"}
                size="sm"
              >
                {JOB_STATUS[s].label}: {num(status.jobs[s])}
              </Badge>
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" className="w-fit" onClick={onOpenJobs}>
          {t.goToJobs}
        </Button>
      </Stat>
    </div>
  );
}

export type AgentsListProps = {
  agents: readonly Agent[];
  revokingId: string | null;
  busyId: string | null;
  error?: string;
  onAskRevoke: (id: string) => void;
  onCancelRevoke: () => void;
  onRevoke: (id: string) => void;
};

function Reachability({ agent }: { agent: Agent }) {
  if (agent.providerReachable === null) return <span className="text-fg-muted">{t.unknown}</span>;
  if (agent.providerReachable)
    return (
      <Badge variant="success" size="sm">
        {t.reachable}
      </Badge>
    );
  return (
    <span className="flex flex-col gap-1">
      <Badge variant="danger" size="sm" className="w-fit">
        {t.unreachable}
      </Badge>
      {agent.providerError && (
        <span dir="ltr" className="text-fg-muted text-start text-xs break-all">
          {agent.providerError}
        </span>
      )}
    </span>
  );
}

export function AgentsList({
  agents,
  revokingId,
  busyId,
  error,
  onAskRevoke,
  onCancelRevoke,
  onRevoke,
}: AgentsListProps) {
  if (agents.length === 0) {
    return (
      <p className="rounded-card bg-surface text-fg-muted px-6 py-8 text-center text-sm">
        {t.noAgents}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {agents.map((agent) => {
          const st = AGENT_STATUS[agent.status];
          return (
            <li key={agent.id} className={`${card} gap-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="font-medium">{agent.name}</h4>
                  <Badge variant={st.variant} dot size="sm">
                    {st.label}
                  </Badge>
                  <span dir="ltr" className="text-fg-muted text-sm">
                    {agent.provider}
                  </span>
                </div>
                {agent.isActive &&
                  (revokingId === agent.id ? (
                    <div
                      className="flex flex-wrap items-center gap-2"
                      role="group"
                      aria-label={t.revokeConfirm}
                    >
                      <span className="text-sm">{t.revokeConfirm}</span>
                      <Button
                        variant="danger"
                        size="sm"
                        loading={busyId === agent.id}
                        onClick={() => onRevoke(agent.id)}
                      >
                        {t.confirmRevoke}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={onCancelRevoke}>
                        {t.cancel}
                      </Button>
                    </div>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => onAskRevoke(agent.id)}>
                      {t.revoke}
                    </Button>
                  ))}
              </div>
              <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-fg-muted">{t.columns.lastSeen}</dt>
                  <dd>{formatDateTime(agent.lastSeenAt)}</dd>
                </div>
                <div>
                  <dt className="text-fg-muted">{t.columns.provider2}</dt>
                  <dd>
                    <Reachability agent={agent} />
                  </dd>
                </div>
                <div>
                  <dt className="text-fg-muted">{t.columns.version}</dt>
                  <dd dir="ltr" className="text-start">
                    {agent.version ?? c.none}
                  </dd>
                </div>
                <div>
                  <dt className="text-fg-muted">IP</dt>
                  <dd dir="ltr" className="text-start">
                    {agent.lastIp ?? c.none}
                  </dd>
                </div>
              </dl>
              {agent.status === "offline" && agent.offlineSince && (
                <p className="text-warn text-sm">
                  {t.offlineSince(formatDateTime(agent.offlineSince))}
                </p>
              )}
              {agent.syncRequestedAt && agent.isActive && (
                <p className="text-fg-muted text-sm">{t.syncPending}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export type CreateAgentFormProps = {
  values: { name: string; provider: string };
  errors: AgentErrors;
  pending: boolean;
  error?: string;
  onChange: (patch: Partial<{ name: string; provider: string }>) => void;
  onSubmit: () => void;
};

export function CreateAgentForm({
  values,
  errors,
  pending,
  error,
  onChange,
  onSubmit,
}: CreateAgentFormProps) {
  return (
    <form
      noValidate
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3 className="font-medium">{t.createTitle}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t.name}
          hint={t.nameHint}
          value={values.name}
          error={errors.name ? t.errors[errors.name] : undefined}
          onChange={(e) => onChange({ name: e.target.value })}
        />
        <Input
          label={t.provider}
          hint={t.providerHint}
          ltr
          value={values.provider}
          error={errors.provider ? t.errors[errors.provider] : undefined}
          onChange={(e) => onChange({ provider: e.target.value })}
        />
      </div>
      {error && (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}
      <Button type="submit" size="sm" className="w-fit" loading={pending}>
        {pending ? t.submitting : t.submit}
      </Button>
    </form>
  );
}

/** کلید عامل؛ فقط یک بار پس از ساخت دیده می‌شود. */
export function TokenBox({
  token,
  copied,
  onCopy,
  onDone,
}: {
  token: string;
  copied: boolean;
  onCopy: () => void;
  onDone: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-card border-warn bg-surface flex flex-col gap-3 border p-5"
    >
      <h3 className="font-medium">{t.tokenTitle}</h3>
      <p className="text-warn text-sm leading-7">{t.tokenWarn}</p>
      <code
        dir="ltr"
        aria-label={t.tokenLabel}
        className="bg-surface-2 rounded-2xl px-4 py-3 text-start text-sm break-all"
      >
        {token}
      </code>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" aria-live="polite" onClick={onCopy}>
          {copied ? t.copied : t.copy}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone}>
          {t.tokenDone}
        </Button>
      </div>
    </div>
  );
}
