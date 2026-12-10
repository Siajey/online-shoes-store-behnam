export const MAX_AGENT_NAME = 60;
export const MAX_NOTE = 300;
export const DEFAULT_PROVIDER = "dasht";

const PROVIDER = /^[a-z][a-z0-9_]{1,29}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AgentErrors = { name?: "required" | "tooLong"; provider?: "invalid" };

/** نام اجباری تا ۶۰ نویسه؛ provider با حرف کوچک شروع و ۲ تا ۳۰ نویسه (حرف کوچک، عدد، _). */
export function validateAgent(raw: {
  name: string;
  provider: string;
}): { ok: true; value: { name: string; provider: string } } | { ok: false; errors: AgentErrors } {
  const name = raw.name.trim().replace(/\s+/g, " ");
  const provider = raw.provider.trim() || DEFAULT_PROVIDER;
  const errors: AgentErrors = {};
  if (!name) errors.name = "required";
  else if (name.length > MAX_AGENT_NAME) errors.name = "tooLong";
  if (!PROVIDER.test(provider)) errors.provider = "invalid";
  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value: { name, provider } };
}

/** یادداشت حل دستی کار: اجباری، حداکثر ۳۰۰ نویسه. */
export function validateNote(
  raw: string,
): { ok: true; value: string } | { ok: false; error: "required" | "tooLong" } {
  const note = raw.trim();
  if (!note) return { ok: false, error: "required" };
  if (note.length > MAX_NOTE) return { ok: false, error: "tooLong" };
  return { ok: true, value: note };
}

export const isUuid = (value: string) => UUID.test(value.trim());
