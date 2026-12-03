const KEY = "stories-seen";
const MAX = 200;
const EMPTY: ReadonlySet<string> = new Set();

let cache: ReadonlySet<string> | null = null;
const listeners = new Set<() => void>();

function read(): ReadonlySet<string> {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    cache = new Set(
      Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [],
    );
  } catch {
    cache = new Set();
  }
  return cache;
}

/** دیده‌شده‌ها در مرورگر (برای مهمان؛ بک‌اند مهمان را ردیابی نمی‌کند). */
export function markSeenLocal(id: string) {
  if (typeof window === "undefined") return;
  const current = read();
  if (current.has(id)) return;
  cache = new Set([...current, id].slice(-MAX));
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...cache]));
  } catch {
    // حافظه در دسترس نیست؛ فقط تا بستن صفحه یادآوری می‌شود.
  }
  listeners.forEach((l) => l());
}

export function subscribeSeen(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getSeenSnapshot = (): ReadonlySet<string> =>
  typeof window === "undefined" ? EMPTY : read();
export const getSeenServerSnapshot = (): ReadonlySet<string> => EMPTY;
