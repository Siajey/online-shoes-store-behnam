export type HealthOverall = "ok" | "degraded" | "down";
export type ProbeStatus = "up" | "degraded" | "down" | "skipped";
export type ProbeGroup = "infrastructure" | "external" | "application";

export type HealthCheck = {
  name: string;
  group: ProbeGroup;
  critical: boolean;
  status: ProbeStatus;
  statusSince: string | null;
  latencyMs: number | null;
  message: string | null;
  details: Record<string, unknown> | null;
  checkedAt: string;
};

export type HealthSummary = { up: number; degraded: number; down: number; skipped: number };

export type HealthReport = {
  status: HealthOverall;
  checkedAt: string;
  summary: HealthSummary;
  checks: HealthCheck[];
};
