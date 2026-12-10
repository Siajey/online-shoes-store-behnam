/** شکل پاسخ‌های /admin/accounting (طبق مستند بک‌اند؛ تاریخ‌ها رشته‌ی ISO). */

export type AgentStatus = "online" | "offline" | "never_connected" | "revoked";

export type Agent = {
  id: string;
  name: string;
  provider: string;
  status: AgentStatus;
  isActive: boolean;
  lastSeenAt: string | null;
  lastIp: string | null;
  version: string | null;
  providerReachable: boolean | null;
  providerError: string | null;
  offlineSince: string | null;
  syncRequestedAt: string | null;
  createdAt: string;
};

export type SyncStatus = "running" | "completed" | "failed" | "abandoned";
export type SyncTrigger = "scheduled" | "manual";

export type SyncRun = {
  id: string;
  agentId: string;
  provider: string;
  trigger: SyncTrigger;
  status: SyncStatus;
  startedAt: string;
  lastBatchAt: string | null;
  finishedAt: string | null;
  itemsReceived: number;
  created: number;
  updated: number;
  unchanged: number;
  overridden: number;
  rejected: number;
  deactivated: number;
  changesStored: number;
  changesTruncated: boolean;
  error: string | null;
};

export type JobStatus = "pending" | "claimed" | "completed" | "needs_attention";

export type JobCounts = Record<JobStatus, number>;

export type AccountingStatus = {
  now: string;
  agents: Agent[];
  lastSync: SyncRun | null;
  lastCompletedSync: SyncRun | null;
  dataAgeSeconds: number | null;
  jobs: JobCounts;
};

export type PageOf<T> = { items: T[]; total: number; page: number; pageSize: number };

export type ChangeKind = "created" | "updated" | "deactivated" | "rejected";

export type ChangeSnapshot = {
  price: number;
  stock: number;
  isActive: boolean;
  title: string;
};

export type SyncChange = {
  externalId: string;
  sku: string;
  kind: ChangeKind;
  before: ChangeSnapshot | null;
  after: ChangeSnapshot | null;
};

export type SyncDetail = { sync: SyncRun; changes: PageOf<SyncChange> };

export type AuditLevel = "info" | "warn" | "error";

export type AuditEntry = {
  id: string;
  at: string;
  event: string;
  level: AuditLevel;
  summary: string;
  agentId: string | null;
  ip: string | null;
  data: unknown;
};

export type Job = {
  id: string;
  type: string;
  status: JobStatus;
  orderId: string | null;
  attempts: number;
  maxAttempts: number;
  nextAttemptAt: string;
  claimedBy: string | null;
  claimedUntil: string | null;
  lastError: string | null;
  payload: unknown;
  result: unknown;
  createdAt: string;
  completedAt: string | null;
};

export type CreatedAgent = { agent: Agent; token: string };
