import { afterEach, describe, expect, it, vi } from "vitest";
import { readJSON, readRaw, removeKey, storageKey, writeJSON } from "../lib/storage";

afterEach(() => {
  vi.unstubAllGlobals();
});

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => { map.delete(k); },
    setItem: (k, v) => { map.set(k, String(v)); },
  };
}

describe("storage safety", () => {
  it("is a no-op without window (SSR)", () => {
    expect(typeof window).toBe("undefined");
    expect(readRaw("x")).toBeNull();
    expect(readJSON("x", 5)).toBe(5);
    expect(writeJSON("x", 1)).toBe(false);
    expect(removeKey("x")).toBe(false);
  });

  it("round-trips JSON with a prefix", () => {
    const store = memoryStorage();
    vi.stubGlobal("window", { localStorage: store });
    expect(writeJSON("prefs", { a: 1 })).toBe(true);
    expect(store.getItem(storageKey("prefs"))).toBe('{"a":1}');
    expect(readJSON("prefs", null)).toEqual({ a: 1 });
  });

  it("survives a throwing localStorage getter (blocked storage)", () => {
    vi.stubGlobal("window", Object.defineProperty({}, "localStorage", { get() { throw new Error("SecurityError"); } }));
    expect(readRaw("x")).toBeNull();
    expect(writeJSON("x", 1)).toBe(false);
    expect(removeKey("x")).toBe(false);
  });

  it("survives quota errors and corrupt JSON", () => {
    const store = memoryStorage();
    store.setItem(storageKey("bad"), "{not json");
    store.setItem = () => { throw new Error("QuotaExceededError"); };
    vi.stubGlobal("window", { localStorage: store });
    expect(writeJSON("x", { big: true })).toBe(false);
    expect(readJSON("bad", "fallback")).toBe("fallback");
  });

  it("applies validators", () => {
    const store = memoryStorage();
    vi.stubGlobal("window", { localStorage: store });
    writeJSON("n", "not-a-number");
    expect(readJSON("n", 0, (v): v is number => typeof v === "number")).toBe(0);
  });
});
