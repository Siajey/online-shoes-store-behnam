import { api } from "@/lib/api";
import type {
  AccountingStatus,
  Agent,
  AuditEntry,
  AuditLevel,
  ChangeKind,
  CreatedAgent,
  Job,
  JobStatus,
  PageOf,
  SyncDetail,
  SyncRun,
} from "./types";

const base = "/admin/accounting";
const id = encodeURIComponent;

export type Paging = { page?: number; pageSize?: number };

export async function fetchStatus(signal?: AbortSignal): Promise<AccountingStatus> {
  const { data } = await api.get<AccountingStatus>(`${base}/status`, { signal });
  return data;
}

export async function createAgent(body: {
  name: string;
  provider?: string;
}): Promise<CreatedAgent> {
  const { data } = await api.post<CreatedAgent>(`${base}/agents`, { csrf: true, body });
  return data;
}

export async function revokeAgent(agentId: string): Promise<Agent> {
  const { data } = await api.post<Agent>(`${base}/agents/${id(agentId)}/revoke`, { csrf: true });
  return data;
}

/** تعداد عامل‌های فعالی که درخواست را می‌گیرند. */
export async function requestSync(): Promise<{ agents: number }> {
  const { data } = await api.post<{ agents: number }>(`${base}/sync-request`, { csrf: true });
  return data;
}

export async function fetchSyncs(paging: Paging = {}, signal?: AbortSignal) {
  const { data } = await api.get<PageOf<SyncRun>>(`${base}/syncs`, {
    query: { ...paging },
    signal,
  });
  return data;
}

export async function fetchSyncDetail(
  syncId: string,
  opts: Paging & { kind?: ChangeKind } = {},
  signal?: AbortSignal,
): Promise<SyncDetail> {
  const { data } = await api.get<SyncDetail>(`${base}/syncs/${id(syncId)}`, {
    query: { ...opts },
    signal,
  });
  return data;
}

export type AuditFilters = Paging & { event?: string; level?: AuditLevel };

export async function fetchAudit(filters: AuditFilters = {}, signal?: AbortSignal) {
  const { data } = await api.get<PageOf<AuditEntry>>(`${base}/audit`, {
    query: { ...filters },
    signal,
  });
  return data;
}

export type JobFilters = Paging & { status?: JobStatus; type?: string; orderId?: string };

export async function fetchJobs(filters: JobFilters = {}, signal?: AbortSignal) {
  const { data } = await api.get<PageOf<Job>>(`${base}/jobs`, { query: { ...filters }, signal });
  return data;
}

export async function enqueuePing(): Promise<Job> {
  const { data } = await api.post<Job>(`${base}/jobs/ping`, { csrf: true });
  return data;
}

export async function enqueueReferenceData(): Promise<Job> {
  const { data } = await api.post<Job>(`${base}/jobs/reference-data`, { csrf: true });
  return data;
}

export async function retryJob(jobId: string): Promise<Job> {
  const { data } = await api.post<Job>(`${base}/jobs/${id(jobId)}/retry`, { csrf: true });
  return data;
}

export async function resolveJob(jobId: string, note: string): Promise<Job> {
  const { data } = await api.post<Job>(`${base}/jobs/${id(jobId)}/resolve`, {
    csrf: true,
    body: { note },
  });
  return data;
}
