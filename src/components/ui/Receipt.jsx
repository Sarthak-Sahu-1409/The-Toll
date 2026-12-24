// ─────────────────────────────────────────────────────────────
// Receipt — The bill. The newest cigarette on top, then the running
// total, the cost at today's pace, and a barcode made of the log.
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";
import {
  PRICE_PER_CIGARETTE,
  MINUTES_LOST_PER_CIGARETTE,
  TAR_PER_CIGARETTE_MG,
  UNDO_WINDOW_MS,
  getSeverityTier,
} from "../../utils/constants";
import {
  countOnDay,
  formatDay,
  formatMinutes,
  formatMoney,
  formatTar,
  formatTime,
} from "../../utils/format";
import useNow from "../../utils/useNow";
import useUndoElapsed from "../../utils/useUndoElapsed";

/** Height of the newest entry — it feeds out of the slot by this much */
const ENTRY_HEIGHT_PX = 124;

const BARCODE_MAX_BARS = 40;
const HOUR_MS = 3_600_000;

/** One line per receipt, tougher as today's count climbs */
const MESSAGES = {
  low: [
    "Every cigarette is doing damage",
    "Your lungs are working overtime",
    `${MINUTES_LOST_PER_CIGARETTE} minutes of life, gone`,
    "The tar is accumulating",
    "Your body is keeping score",
    "This adds up faster than you think",
  ],
  med: [
    "The bill is filling up",
    "You're accelerating the damage",
    "That money could have been something",
    "Your future self is watching",
    "The cough will come eventually",
    "Every pack is a small funeral",
    "You can feel it in your chest",
  ],
  high: [
    "Critical: danger level maxed",
    "You can't outrun the consequences",
    "The damage is no longer theoretical",
    "This is what addiction looks like",
    "Your body is screaming, are you listening?",
    "There is no safe amount",
  ],
};

/** Today's count sets the tone, the receipt number picks the line */
function messageFor(receiptNumber, smokedToday) {
  const messages = MESSAGES[getSeverityTier(smokedToday)];
  return messages[receiptNumber % messages.length];
}

export default function Receipt() {
  const count = useTollStore((s) => s.count);
  const history = useTollStore((s) => s.history);
  const lastLogged = useTollStore((s) => s.lastLogged);
  const canUndo = useTollStore((s) => s.canUndo);
  const now = useNow();
  const undoElapsed = useUndoElapsed();

  const minutesLost = count * MINUTES_LOST_PER_CIGARETTE;
  const smokedToday = countOnDay(history, now);
  const costToday = smokedToday * PRICE_PER_CIGARETTE;

  return (
    <section
      aria-label="Receipt"
      style={{
        "--entry-height": `${ENTRY_HEIGHT_PX}px`,
        "--undo-window": `${UNDO_WINDOW_MS}ms`,
        "--undo-elapsed": `${undoElapsed}ms`,
      }}
    >
      {/* Printer slot */}
      <div className="relative z-10 -mx-2 h-3 rounded-full bg-asphalt-deep" />

      <div className="-mt-1.5 overflow-hidden">
        <div
          key={canUndo ? lastLogged : "settled"}
          className={`receipt-paper bg-paper px-5 pt-6 pb-8 font-mono text-[13px] leading-5 text-ink ${
            canUndo ? "receipt-printing" : ""
          }`}
        >
          {count > 0 ? (
            <div style={{ height: ENTRY_HEIGHT_PX }}>
              <Line label={`Receipt ${count}`}>
                {formatDay(lastLogged)}, {formatTime(lastLogged)}
              </Line>
              <Line label="1 cigarette">
                <span className="text-[32px] leading-10 font-medium">
                  {formatMoney(PRICE_PER_CIGARETTE)}
                </span>
              </Line>
              <Line label="Life">{MINUTES_LOST_PER_CIGARETTE} min</Line>
              <Line label="Tar">{TAR_PER_CIGARETTE_MG} mg</Line>
              <Rule />
            </div>
          ) : (
            <>
              <p>No cigarettes logged yet. Keep it that way.</p>
              <Rule />
            </>
          )}

          <Line id="stat-count" label="Smoked to date">
            {count} × {formatMoney(PRICE_PER_CIGARETTE)}
          </Line>
          <Line id="stat-money" label="Money burned" strong>
            {formatMoney(count * PRICE_PER_CIGARETTE)}
          </Line>
          <Line id="stat-time" label={`Life lost, ${minutesLost.toLocaleString("en-IN")} min`} strong>
            {formatMinutes(minutesLost)}
          </Line>
          <Line id="stat-tar" label="Tar in your lungs" strong>
            {formatTar(count * TAR_PER_CIGARETTE_MG)}
          </Line>
          <Rule />

          <p className="text-ink-dim">At today's pace</p>
          <Line label="Today">{formatMoney(costToday)}</Line>
          <Line label="Weekly">{formatMoney(costToday * 7)}</Line>
          <Line label="Monthly">{formatMoney(costToday * 30)}</Line>
          <Line label="Yearly">{formatMoney(costToday * 365)}</Line>

          {count > 0 && (
            <>
              <Barcode history={history} />
              <p className="mt-3">{messageFor(count, smokedToday)}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Line({ id, label, strong = false, children }) {
  return (
    <div id={id} className="flex items-end justify-between gap-3">
      <span className="text-ink-dim">{label}</span>
      <span className={strong ? "font-medium" : ""}>{children}</span>
    </div>
  );
}

function Rule() {
  return <hr className="my-3 border-dashed border-ink/40" />;
}

/** One bar per cigarette, as wide as the time that passed before it */
function Barcode({ history }) {
  const recent = history.slice(-BARCODE_MAX_BARS);

  return (
    <div className="mt-4 flex h-10 gap-[3px] overflow-hidden" aria-hidden="true">
      {recent.map((timestamp, i) => {
        const gapHours = i ? (new Date(timestamp) - new Date(recent[i - 1])) / HOUR_MS : 0;
        const width = Math.round(Math.min(14, Math.max(2, gapHours / 1.6)));
        return <span key={`${i}-${timestamp}`} className="min-w-0.5 bg-ink" style={{ width }} />;
      })}
    </div>
  );
}
