// ─────────────────────────────────────────────────────────────
// LogAction — Logs a cigarette, voids it for 5 seconds, and says
// what is happening with the accountability email
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";
import useTollStore from "../../store/store";
import { PRICE_PER_CIGARETTE, UNDO_WINDOW_MS, getSeverityTier } from "../../utils/constants";
import { countOnDay, formatMoney } from "../../utils/format";
import useNow from "../../utils/useNow";
import useUndoElapsed from "../../utils/useUndoElapsed";

/**
 * Log and Void share one button. Taps this soon after it changes are
 * ignored, so a double tap can't void a fresh log and a late Void can't
 * log another cigarette.
 */
const SWAP_GUARD_MS = 600;

/**
 * @param {{ onOpenSettings: () => void }} props
 */
export default function LogAction({ onOpenSettings }) {
  const canUndo = useTollStore((s) => s.canUndo);
  const lastLogged = useTollStore((s) => s.lastLogged);
  const increment = useTollStore((s) => s.increment);
  const undo = useTollStore((s) => s.undo);
  const undoElapsed = useUndoElapsed();

  const swap = useRef({ canUndo, at: 0 });
  useEffect(() => {
    if (swap.current.canUndo !== canUndo) swap.current = { canUndo, at: Date.now() };
  }, [canUndo]);

  const handleClick = () => {
    if (Date.now() - swap.current.at < SWAP_GUARD_MS) return;
    if (canUndo) undo();
    else increment();
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-chalk/10 bg-asphalt px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:border-0 lg:p-0">
      <div className="mx-auto max-w-md lg:mx-0">
        <button
          id={canUndo ? "undo-button" : "counter-button"}
          onClick={handleClick}
          className={`relative h-14 w-full touch-manipulation overflow-hidden rounded-xl text-[17px] font-semibold transition-[background-color,transform] duration-150 ease-out select-none active:scale-[0.98] ${
            canUndo
              ? "bg-chalk text-ink hover:bg-white"
              : "bg-signal text-signal-ink hover:bg-[#ffc825]"
          }`}
        >
          {canUndo ? "Void this receipt" : "I smoked one"}
          {canUndo && (
            <span
              key={lastLogged}
              className="undo-drain absolute inset-x-0 bottom-0 h-1 bg-ink"
              style={{
                "--undo-window": `${UNDO_WINDOW_MS}ms`,
                "--undo-elapsed": `${undoElapsed}ms`,
              }}
            />
          )}
        </button>

        <EmailStatus onOpenSettings={onOpenSettings} />
      </div>
    </div>
  );
}

/** One line under the button: what a tap does, or where the email is */
function EmailStatus({ onOpenSettings }) {
  const canUndo = useTollStore((s) => s.canUndo);
  const history = useTollStore((s) => s.history);
  const lastLogged = useTollStore((s) => s.lastLogged);
  const status = useTollStore((s) => s.emailStatus);
  const detail = useTollStore((s) => s.emailStatusMsg);
  const friendName = useTollStore((s) => s.friendName);
  const isConfigured = useTollStore((s) =>
    Boolean(s.ejsServiceId && s.ejsTemplateId && s.ejsPublicKey && s.friendEmail)
  );

  let tone = "text-chalk-dim";
  let content = `Prints a ${formatMoney(PRICE_PER_CIGARETTE)} receipt`;
  let announcement = "";

  if (canUndo) {
    const smokedToday = countOnDay(history, new Date(lastLogged));
    const critical = getSeverityTier(smokedToday) !== "low";
    announcement = isConfigured
      ? `Cigarette logged. ${friendName} gets an email in 5 seconds unless you void it.`
      : "Cigarette logged. You can void it for 5 seconds.";
    announcement += critical ? ` ${smokedToday} today, critical level.` : ` ${smokedToday} today.`;
    content = <Countdown friendName={isConfigured ? friendName : null} />;
  } else if (status === "unconfigured") {
    announcement = "Nobody was told, email isn't set up.";
    content = (
      <>
        Nobody was told.{" "}
        <button
          id="email-status-badge"
          onClick={onOpenSettings}
          className="-my-2 py-2 text-chalk underline underline-offset-4"
        >
          Set up email
        </button>
      </>
    );
  } else if (status === "sending") {
    announcement = content = `Emailing ${friendName}`;
  } else if (status === "sent") {
    // The store reuses "sent" for the test button in Settings
    announcement = content = detail.startsWith("Test")
      ? "Test email sent"
      : `${friendName} has been notified`;
    tone = "text-clear";
  } else if (status === "error") {
    announcement = content = detail;
    tone = "text-alert";
  }

  return (
    <>
      <p className={`mt-2 text-center text-sm lg:text-left ${tone}`}>{content}</p>
      <p className="sr-only" role="status">
        {announcement}
      </p>
    </>
  );
}

function Countdown({ friendName }) {
  const lastLogged = useTollStore((s) => s.lastLogged);
  const now = useNow(200);
  const elapsed = now - new Date(lastLogged);
  const seconds = Math.min(
    UNDO_WINDOW_MS / 1000,
    Math.max(1, Math.ceil((UNDO_WINDOW_MS - elapsed) / 1000))
  );

  return friendName ? `${friendName} gets an email in ${seconds}s` : `Final in ${seconds}s`;
}
