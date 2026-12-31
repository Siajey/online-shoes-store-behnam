import type { BadgeVariant } from "@/components/ui/badge";
import { toPersianDigits } from "@/lib/format";
import { healthCopy as t } from "./copy";
import type { HealthOverall, ProbeGroup, ProbeStatus } from "./types";

export const OVERALL_VARIANT: Record<HealthOverall, BadgeVariant> = {
  ok: "success",
  degraded: "warning",
  down: "danger",
};

export const PROBE_VARIANT: Record<ProbeStatus, BadgeVariant> = {
  up: "success",
  degraded: "warning",
  down: "danger",
  skipped: "neutral",
};

export const GROUP_ORDER: readonly ProbeGroup[] = ["infrastructure", "external", "application"];

/** نام فارسی پروب؛ برای نام ناشناخته (پروب جدید در بک‌اند) همان نام انگلیسی نمایش داده می‌شود. */
export function probeLabel(name: string): string {
  return t.probes[name] ?? name;
}

export function latencyText(ms: number | null): string {
  return ms === null ? "—" : `${toPersianDigits(Math.round(ms))} ${t.ms}`;
}

/** «۲ ساعت و ۵ دقیقه» از ثانیه. */
export function durationText(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const parts: string[] = [];
  if (d) parts.push(`${toPersianDigits(d)} روز`);
  if (h) parts.push(`${toPersianDigits(h)} ساعت`);
  if (m || parts.length === 0) parts.push(`${toPersianDigits(m)} دقیقه`);
  return parts.join(" و ");
}

export function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function str(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
