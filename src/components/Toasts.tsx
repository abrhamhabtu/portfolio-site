import { Square, X } from "lucide-react";
import { useUi } from "./UiProvider";

export function Toasts() {
  const { toasts, dismissToast, musicPlaying, stopMusic } = useUi();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {musicPlaying && (
        <div className="music-pill">
          <span className="music-pill__eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="music-pill__text">
            <strong>Voice mode</strong> · Never Gonna Give You Up
          </span>
          <button type="button" className="music-pill__stop" onClick={stopMusic} aria-label="Stop music">
            <Square size={11} fill="currentColor" aria-hidden="true" /> Stop
          </button>
        </div>
      )}
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span>{t.message}</span>
          {t.action && (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                t.action!.run();
                dismissToast(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" className="toast__close" aria-label="Dismiss notification" onClick={() => dismissToast(t.id)}>
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
