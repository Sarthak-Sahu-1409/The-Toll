// ─────────────────────────────────────────────────────────────
// UndoToast — 5-second undo notification
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import useTollStore from "../../store/store";
import { UNDO_WINDOW_MS } from "../../utils/constants";

/**
 * Slides in from the bottom when canUndo is true.
 * Shows a shrinking progress bar for the remaining undo window.
 * Disappears when the window expires or undo is clicked.
 */
export default function UndoToast() {
  const canUndo = useTollStore((s) => s.canUndo);
  const undo = useTollStore((s) => s.undo);
  const [progress, setProgress] = useState(100);

  // Animate the progress bar countdown
  useEffect(() => {
    if (!canUndo) {
      setProgress(100);
      return;
    }

    setProgress(100);
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / UNDO_WINDOW_MS) * 100);
      setProgress(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 50);

    return () => clearInterval(interval);
  }, [canUndo]);

  if (!canUndo) return null;

  return (
    <div
      id="undo-toast"
      className="
        fixed bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-50
        w-max max-w-[calc(100vw-2rem)]
        animate-slide-up
      "
    >
      <div
        className="
          relative overflow-hidden
          flex items-center gap-3 sm:gap-4
          bg-neutral-900/90 backdrop-blur-lg
          border border-neutral-700/50
          rounded-lg px-4 py-2.5 sm:px-5 sm:py-3
          shadow-[0_4px_30px_rgba(0,0,0,0.5)]
        "
      >
        {/* Warning icon */}
        <span className="text-amber-400 text-sm font-mono">⚠</span>

        {/* Message */}
        <span className="text-neutral-300 text-xs font-mono tracking-wide">
          Cigarette logged.
        </span>

        {/* Undo button */}
        <button
          id="undo-button"
          onClick={undo}
          className="
            text-red-400 hover:text-red-300
            text-xs font-mono font-bold uppercase tracking-widest
            border border-red-500/30 rounded px-3 py-1
            hover:bg-red-500/10
            transition-all duration-150
            cursor-pointer
          "
        >
          Undo
        </button>

        {/* Countdown progress bar */}
        <span
          className="absolute bottom-0 left-0 h-[2px] bg-red-500/60 transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
