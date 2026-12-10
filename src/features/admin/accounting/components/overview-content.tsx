"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/format";
import { createAgent, fetchStatus, requestSync, revokeAgent } from "../api";
import { accountingCopy as c } from "../copy";
import { accountingError } from "../errors";
import { useLoad } from "../use-load";
import { DEFAULT_PROVIDER, validateAgent, type AgentErrors } from "../validation";
import { LoadStatus } from "./pager";
import { AgentsList, CreateAgentForm, SummaryCards, TokenBox } from "./overview-view";

const t = c.overview;
const NO_PARAMS = {};

export function OverviewContent({ onOpenJobs }: { onOpenJobs: () => void }) {
  const { state, reload } = useLoad(
    NO_PARAMS,
    useCallback((_p: object, s: AbortSignal) => fetchStatus(s), []),
  );

  const [values, setValues] = useState({ name: "", provider: DEFAULT_PROVIDER });
  const [errors, setErrors] = useState<AgentErrors>({});
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | undefined>();
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [agentError, setAgentError] = useState<string | undefined>();

  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | undefined>();
  const [syncError, setSyncError] = useState<string | undefined>();

  async function submit() {
    const result = validateAgent(values);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setCreateError(undefined);
    setCreating(true);
    try {
      const created = await createAgent(result.value);
      setToken(created.token);
      setCopied(false);
      setValues({ name: "", provider: DEFAULT_PROVIDER });
      reload();
    } catch (e) {
      setCreateError(accountingError(e, t.createError));
    } finally {
      setCreating(false);
    }
  }

  async function revoke(id: string) {
    setBusyId(id);
    setAgentError(undefined);
    try {
      await revokeAgent(id);
      setRevokingId(null);
      reload();
    } catch (e) {
      setAgentError(accountingError(e, t.revokeError));
    } finally {
      setBusyId(null);
    }
  }

  async function sync() {
    setSyncing(true);
    setNotice(undefined);
    setSyncError(undefined);
    try {
      const { agents } = await requestSync();
      setNotice(t.syncRequested(toPersianDigits(agents)));
      reload();
    } catch (e) {
      setSyncError(accountingError(e, c.actionError));
    } finally {
      setSyncing(false);
    }
  }

  function copyToken() {
    if (!token) return;
    void navigator.clipboard
      ?.writeText(token)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => undefined);
  }

  if (state.status !== "ready") return <LoadStatus state={state} onRetry={reload} />;
  const status = state.data;

  return (
    <div className="flex flex-col gap-6" aria-busy={state.refreshing}>
      <SummaryCards status={status} onOpenJobs={onOpenJobs} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">{t.agents}</h2>
          <p className="text-fg-muted text-sm leading-7">{t.agentsHint}</p>
        </div>
        <Button size="sm" loading={syncing} onClick={() => void sync()}>
          {syncing ? t.requesting : t.requestSync}
        </Button>
      </div>
      {notice && (
        <p role="status" className="text-ok text-sm leading-7">
          {notice}
        </p>
      )}
      {syncError && (
        <p role="alert" className="text-danger text-sm">
          {syncError}
        </p>
      )}

      {token && (
        <TokenBox token={token} copied={copied} onCopy={copyToken} onDone={() => setToken(null)} />
      )}

      <AgentsList
        agents={status.agents}
        revokingId={revokingId}
        busyId={busyId}
        error={agentError}
        onAskRevoke={setRevokingId}
        onCancelRevoke={() => setRevokingId(null)}
        onRevoke={(id) => void revoke(id)}
      />

      <CreateAgentForm
        values={values}
        errors={errors}
        pending={creating}
        error={createError}
        onChange={(patch) => setValues((v) => ({ ...v, ...patch }))}
        onSubmit={() => void submit()}
      />
    </div>
  );
}
