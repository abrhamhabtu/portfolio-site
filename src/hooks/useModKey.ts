import { useHydrated } from "./useHydrated";

/** "⌘" on Apple platforms, "Ctrl" elsewhere — "Ctrl" during SSR/hydration to avoid mismatches. */
export function useModKey(): string {
  const hydrated = useHydrated();
  if (!hydrated || typeof navigator === "undefined") return "Ctrl";
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl";
}
