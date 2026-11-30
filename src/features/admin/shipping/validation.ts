import { toEnglishDigits } from "@/lib/format";
import type { MethodForm } from "./types";

export const CODE_PATTERN = /^[a-z][a-z0-9_]{1,29}$/;
export const LIMITS = { name: 60, description: 200, service: 50 } as const;
export const CARRIERS = ["rate_table", "iran_post", "tipax"] as const;

export type FieldError = "required" | "tooLong" | "code" | "integer" | "min1";
export type FormErrors = Partial<Record<keyof MethodForm, FieldError>>;

/** بدنه‌ی POST/PATCH. code فقط هنگام ساخت می‌رود (قابل تغییر نیست). */
export type MethodPayload = {
  code?: string;
  name: string;
  description: string | null;
  carrier: string;
  service: string;
  isActive: boolean;
  position: number;
  fallbackFee: number | null;
  freeThreshold: number | null;
  handlingFee: number;
};

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

/** عدد صحیح نامنفی از متن (ارقام فارسی هم قبول)؛ خالی = null. */
function parseInt0(text: string): number | null | "bad" {
  const t = toEnglishDigits(text).replace(/[,٬\s]/g, "");
  if (t === "") return null;
  return /^\d+$/.test(t) ? Number(t) : "bad";
}

export function validateMethod(
  raw: MethodForm,
  mode: "create" | "edit",
): { ok: true; value: MethodPayload } | { ok: false; errors: FormErrors } {
  const errors: FormErrors = {};
  const code = raw.code.trim();
  const name = clean(raw.name);
  const description = clean(raw.description);
  const service = clean(raw.service);

  if (mode === "create" && !CODE_PATTERN.test(code)) errors.code = code ? "code" : "required";
  if (!name) errors.name = "required";
  else if (name.length > LIMITS.name) errors.name = "tooLong";
  if (description.length > LIMITS.description) errors.description = "tooLong";
  if (!raw.carrier) errors.carrier = "required";
  if (!service) errors.service = "required";
  else if (service.length > LIMITS.service) errors.service = "tooLong";

  const position = parseInt0(raw.position);
  if (position === "bad") errors.position = "integer";
  const handling = parseInt0(raw.handlingFee);
  if (handling === "bad") errors.handlingFee = "integer";
  const fallback = parseInt0(raw.fallbackFee);
  if (fallback === "bad") errors.fallbackFee = "integer";
  const free = parseInt0(raw.freeThreshold);
  if (free === "bad") errors.freeThreshold = "integer";
  else if (free === 0) errors.freeThreshold = "min1";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      ...(mode === "create" ? { code } : {}),
      name,
      description: description || null,
      carrier: raw.carrier,
      service,
      isActive: raw.isActive,
      position: position === null || position === "bad" ? 0 : position,
      fallbackFee: fallback === "bad" ? null : fallback,
      freeThreshold: free === "bad" ? null : free,
      handlingFee: handling === null || handling === "bad" ? 0 : handling,
    },
  };
}
