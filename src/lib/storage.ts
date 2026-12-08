/**
 * SSR-safe, exception-safe localStorage helpers.
 * Every access is wrapped in try/catch: storage can be missing (SSR, tests),
 * blocked (privacy mode, sandboxed iframes) or full (QuotaExceededError).
 */

const PREFIX = "ah.v2.";

function getStore(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    const store = window.localStorage;
    return store ?? null;
  } catch {
    return null;
  }
}

export function storageKey(key: string): string {
  return PREFIX + key;
}

export function readRaw(key: string): string | null {
  try {
    return getStore()?.getItem(storageKey(key)) ?? null;
  } catch {
    return null;
  }
}

export function readJSON<T>(key: string, fallback: T, validate?: (value: unknown) => value is T): T {
  const raw = readRaw(key);
  if (raw == null) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    const store = getStore();
    if (!store) return false;
    store.setItem(storageKey(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function writeRaw(key: string, value: string): boolean {
  try {
    const store = getStore();
    if (!store) return false;
    store.setItem(storageKey(key), value);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): boolean {
  try {
    const store = getStore();
    if (!store) return false;
    store.removeItem(storageKey(key));
    return true;
  } catch {
    return false;
  }
}
