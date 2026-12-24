import { useMemo } from "react";
import useTollStore from "../store/store";

/**
 * Milliseconds of the undo window already used when it opened on screen.
 * Near 0 after a tap, more when the app reopens mid-window, so the
 * animations start where they left off.
 */
export default function useUndoElapsed() {
  const canUndo = useTollStore((s) => s.canUndo);
  const lastLogged = useTollStore((s) => s.lastLogged);

  return useMemo(
    () => (canUndo ? Math.max(0, Date.now() - new Date(lastLogged)) : 0),
    [canUndo, lastLogged]
  );
}
