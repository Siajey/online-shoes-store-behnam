import type { BadgeVariant } from "@/components/ui/badge";
import { toPersianDigits } from "@/lib/format";
import type {
  AgentStatus,
  AuditLevel,
  ChangeKind,
  ChangeSnapshot,
  JobStatus,
  SyncChange,
  SyncStatus,
  SyncTrigger,
} from "./types";

type Label = { label: string; variant: BadgeVariant };

export const AGENT_STATUS: Record<AgentStatus, Label> = {
  online: { label: "آنلاین", variant: "success" },
  offline: { label: "آفلاین", variant: "warning" },
  never_connected: { label: "هرگز متصل نشده", variant: "neutral" },
  revoked: { label: "ابطال‌شده", variant: "danger" },
};

export const SYNC_STATUS: Record<SyncStatus, Label> = {
  running: { label: "در حال اجرا", variant: "brand" },
  completed: { label: "موفق", variant: "success" },
  failed: { label: "ناموفق", variant: "danger" },
  abandoned: { label: "رهاشده", variant: "warning" },
};

export const SYNC_TRIGGER: Record<SyncTrigger, string> = {
  scheduled: "زمان‌بندی‌شده",
  manual: "دستی",
};

export const JOB_STATUS: Record<JobStatus, Label> = {
  pending: { label: "در صف", variant: "neutral" },
  claimed: { label: "در حال انجام", variant: "brand" },
  completed: { label: "انجام‌شده", variant: "success" },
  needs_attention: { label: "نیازمند بررسی", variant: "danger" },
};
export const JOB_STATUSES = Object.keys(JOB_STATUS) as JobStatus[];

const JOB_TYPE: Record<string, string> = {
  ping: "آزمایش اتصال",
  "reference-data": "دریافت اطلاعات پایه",
  "invoice.create": "ثبت فاکتور",
};
export const JOB_TYPES = Object.keys(JOB_TYPE);
export const jobTypeLabel = (type: string) => JOB_TYPE[type] ?? type;

export const AUDIT_LEVEL: Record<AuditLevel, Label> = {
  info: { label: "اطلاع", variant: "neutral" },
  warn: { label: "هشدار", variant: "warning" },
  error: { label: "خطا", variant: "danger" },
};
export const AUDIT_LEVELS = Object.keys(AUDIT_LEVEL) as AuditLevel[];

const AUDIT_EVENT: Record<string, string> = {
  "agent.created": "عامل ساخته شد",
  "agent.revoked": "عامل ابطال شد",
  "agent.offline": "عامل آفلاین شد",
  "agent.online": "عامل آنلاین شد",
  "provider.down": "سرویس حسابداری پاسخ نمی‌دهد",
  "provider.up": "سرویس حسابداری برگشت",
  "sync.requested": "همگام‌سازی درخواست شد",
  "job.needs_attention": "کار نیازمند بررسی شد",
  "job.retried": "کار دوباره در صف قرار گرفت",
  "job.resolved": "کار دستی حل شد",
};
export const AUDIT_EVENTS = Object.keys(AUDIT_EVENT);
export const auditEventLabel = (event: string) => AUDIT_EVENT[event] ?? event;

export const CHANGE_KIND: Record<ChangeKind, Label> = {
  created: { label: "جدید", variant: "success" },
  updated: { label: "به‌روزرسانی", variant: "brand" },
  deactivated: { label: "غیرفعال‌شده", variant: "warning" },
  rejected: { label: "ردشده", variant: "danger" },
};
export const CHANGE_KINDS = Object.keys(CHANGE_KIND) as ChangeKind[];

/** تاریخ و ساعت شمسی به وقت تهران؛ مقدار نامعتبر یا خالی «—» می‌شود. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(date);
}

/** «۵ دقیقه پیش» از روی ثانیه. null یعنی نامشخص. */
export function ageText(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return "—";
  if (seconds < 60) return "چند ثانیه پیش";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${toPersianDigits(hours)} ساعت پیش`;
  return `${toPersianDigits(Math.floor(hours / 24))} روز پیش`;
}

/** داده‌ی قدیمی‌تر از یک روز هشدار می‌گیرد. */
export const ageVariant = (seconds: number | null): BadgeVariant =>
  seconds === null ? "neutral" : seconds > 86_400 ? "warning" : "success";

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}

/** خط‌های «قبل ← بعد» برای فیلدهایی که در یک تغییر فرق کرده‌اند. */
export function describeChange(
  change: SyncChange,
): { field: keyof ChangeSnapshot; from?: string; to?: string }[] {
  const { before, after } = change;
  const fmt = (field: keyof ChangeSnapshot, s: ChangeSnapshot | null): string | undefined => {
    if (!s) return undefined;
    const v = s[field];
    return typeof v === "number"
      ? toPersianDigits(v.toLocaleString("en-US"))
      : typeof v === "boolean"
        ? v
          ? "فعال"
          : "غیرفعال"
        : v;
  };
  const fields: (keyof ChangeSnapshot)[] = ["title", "price", "stock", "isActive"];
  return fields
    .map((field) => ({ field, from: fmt(field, before), to: fmt(field, after) }))
    .filter(
      (r) =>
        (change.kind === "updated" ? r.from !== r.to : true) &&
        (r.from !== undefined || r.to !== undefined),
    );
}
