import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), object, iframe';

/** Tracks active focus traps in open order so only the topmost overlay handles Escape/Tab. */
const TRAP_STACK: symbol[] = [];

export function focusableIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute("inert") && !el.closest("[inert]") && el.getClientRects().length > 0,
  );
}

interface Options {
  onEscape?: () => void;
  initialFocus?: RefObject<HTMLElement | null>;
  /** Restore focus to the previously focused element on deactivate (default true). */
  restoreFocus?: boolean;
}

/** Traps Tab focus inside `ref` while `active`, handles Escape, and restores focus afterwards. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, options: Options = {}): void {
  const opts = useRef(options);
  opts.current = options;

  useEffect(() => {
    if (!active) return;
    const root = ref.current;
    if (!root) return;
    const token = Symbol("focus-trap");
    TRAP_STACK.push(token);
    const isTop = () => TRAP_STACK[TRAP_STACK.length - 1] === token;
    const previous = document.activeElement as HTMLElement | null;

    const focusFirst = () => {
      if (!isTop()) return;
      const target = opts.current.initialFocus?.current ?? focusableIn(root)[0] ?? root;
      target.focus({ preventScroll: true });
    };
    const raf = requestAnimationFrame(focusFirst);

    const onKey = (e: KeyboardEvent) => {
      if (!isTop()) return;
      if (e.key === "Escape" && opts.current.onEscape) {
        e.stopPropagation();
        e.preventDefault();
        opts.current.onEscape();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusableIn(root);
      if (items.length === 0) {
        e.preventDefault();
        root.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !root.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !root.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey, true);
      const wasTop = isTop();
      const idx = TRAP_STACK.lastIndexOf(token);
      if (idx !== -1) TRAP_STACK.splice(idx, 1);
      if (wasTop && opts.current.restoreFocus !== false && previous && document.contains(previous)) {
        requestAnimationFrame(() => previous.focus({ preventScroll: true }));
      }
    };
  }, [active, ref]);
}
