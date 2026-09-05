// ─────────────────────────────────────────────────────────────
// RecentLog — Shows the last few cigarette timestamps
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";

/**
 * Compact list of the most recent cigarette log timestamps.
 * Creates a sense of accumulation and frequency awareness.
 */
export default function RecentLog() {
  const history = useTollStore((s) => s.history);
  const count = useTollStore((s) => s.count);

  // Show last 5 entries, most recent first
  const recent = history.slice(-5).reverse();

  if (count === 0) {
    return (
      <div className="w-full max-w-2xl animate-fade-in-delay-3">
        <div className="rounded-lg border border-neutral-800/30 bg-neutral-950/40 backdrop-blur-sm px-4 py-3 text-center">
          <p className="text-[10px] font-mono text-neutral-600 tracking-wider">
            No cigarettes logged yet. Keep it that way.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl animate-fade-in-delay-3">
      <div className="rounded-lg border border-neutral-800/30 bg-neutral-950/40 backdrop-blur-sm px-4 py-2.5">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[8px] font-mono uppercase tracking-[0.25em] text-neutral-600">
            Recent Activity
          </span>
          <span className="text-[8px] font-mono tabular-nums text-neutral-600">
            {count} total
          </span>
        </div>

        {/* Log entries */}
        <div className="flex flex-col gap-1">
          {recent.map((timestamp, i) => {
            const date = new Date(timestamp);
            const isLatest = i === 0;
            return (
              <div
                key={timestamp + i}
                className={`
                  flex items-center gap-2 py-0.5
                  ${isLatest ? "text-neutral-300" : "text-neutral-600"}
                `}
              >
                {/* Index dot */}
                <span
                  className={`w-1 h-1 rounded-full flex-shrink-0 ${
                    isLatest ? "bg-red-500" : "bg-neutral-700"
                  }`}
                />

                {/* Timestamp */}
                <span className="text-[10px] font-mono tabular-nums tracking-wide">
                  {date.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                  })}
                </span>

                {/* Relative label for latest */}
                {isLatest && (
                  <span className="text-[8px] font-mono uppercase tracking-widest text-red-500/60 ml-auto">
                    Latest
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
