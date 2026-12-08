import { X } from "lucide-react";
import { useId, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useHydrated } from "../hooks/useHydrated";
import { cx } from "../lib/cx";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (still announced). */
  hideTitle?: boolean;
  description?: string;
  children: ReactNode;
  className?: string;
  initialFocus?: RefObject<HTMLElement | null>;
  size?: "sm" | "md" | "lg";
}

/** Modal dialog: portal, scrim, focus trap, Escape to close, focus restoration. */
export function Dialog({ open, onClose, title, hideTitle, description, children, className, initialFocus, size = "md" }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const hydrated = useHydrated();
  useFocusTrap(ref, open, { onEscape: onClose, ...(initialFocus ? { initialFocus } : {}) });
  if (!open || !hydrated) return null;
  return createPortal(
    <div className="dialog-layer">
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={cx("dialog", `dialog--${size}`, className)}
        tabIndex={-1}
      >
        <div className="dialog__head">
          <h2 id={titleId} className={cx("dialog__title", hideTitle && "sr-only")}>
            {title}
          </h2>
          <button type="button" className="iconbtn dialog__close" onClick={onClose} aria-label="Close dialog">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {description && (
          <p id={descId} className="dialog__desc">
            {description}
          </p>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
