// ─────────────────────────────────────────────────────────────
// RecentLog — The last few receipts
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";
import { PRICE_PER_CIGARETTE } from "../../utils/constants";
import { formatDay, formatMoney, formatTime } from "../../utils/format";

const VISIBLE_ENTRIES = 5;

export default function RecentLog() {
  const history = useTollStore((s) => s.history);
  const count = useTollStore((s) => s.count);

  // The receipt already carries the empty message
  if (count === 0) return null;

  const recent = history.slice(-VISIBLE_ENTRIES).reverse();

  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-medium">Last receipts</h2>
        <span className="text-sm text-chalk-dim">{count} total</span>
      </div>
      <ol>
        {recent.map((timestamp, i) => (
          <li
            key={`${count - i}-${timestamp}`}
            className={`flex h-9 items-center justify-between border-t border-chalk/10 ${
              i === 0 ? "" : "text-chalk-dim"
            }`}
          >
            <span>
              {formatDay(timestamp)}, {formatTime(timestamp)}
            </span>
            <span>{formatMoney(PRICE_PER_CIGARETTE)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
