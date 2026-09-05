// ─────────────────────────────────────────────────────────────
// SessionInfo — Header with session metadata and danger level
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import useTollStore from "../../store/store";
import { SEVERITY_THRESHOLD, getSeverityTier } from "../../utils/constants";

/**
 * Top-bar showing:
 * - Current date/time (updating live)
 * - Session status indicator
 * - Danger level meter
 * - Critical level warning
 */
export default function SessionInfo() {
  const count = useTollStore((s) => s.count);
  const lastLogged = useTollStore((s) => s.lastLogged);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const tier = getSeverityTier(count);
  const isCritical = tier !== "low";
  const maxDanger = SEVERITY_THRESHOLD * 2;
  const dangerLevel = Math.min(count, maxDanger);
  const dangerPercent = (dangerLevel / maxDanger) * 100;

  // Time since last cigarette
  const timeSinceLast = lastLogged
    ? formatTimeSince(new Date(lastLogged), time)
    : "—";

  return (
    <div className="w-full max-w-2xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-1">
        {/* Left: Date & time */}
        <div className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isCritical ? "bg-red-500 animate-ping" : "bg-green-500 animate-ping"}`} style={{ animationDuration: "2s" }} />
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isCritical ? "bg-red-500" : "bg-green-500"}`} />
          </span>
          <span className="text-[10px] font-mono text-neutral-500 tabular-nums tracking-wider">
            {time.toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
            <span className="text-neutral-700 mx-1.5">|</span>
            {time.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
            <span className="hidden sm:inline">
              :{String(time.getSeconds()).padStart(2, "0")}
            </span>
          </span>
        </div>

        {/* Center: Danger level */}
        <div className="flex items-center gap-2.5 flex-1 min-w-36 max-w-48">
          <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-600 whitespace-nowrap">
            Danger
          </span>
          <div className="flex-1 h-1 bg-neutral-900 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${dangerPercent}%`,
                background:
                  tier === "high"
                    ? "linear-gradient(90deg, #ef4444, #dc2626)"
                    : tier === "med"
                      ? "linear-gradient(90deg, #f59e0b, #ef4444)"
                      : "linear-gradient(90deg, #22c55e, #f59e0b)",
              }}
            />
          </div>
          <span className="text-[9px] font-mono tabular-nums text-neutral-500 w-6 text-right">
            {dangerLevel}/{maxDanger}
          </span>
        </div>

        {/* Right: Time since last */}
        <div className="text-right ml-auto">
          <span className="text-[8px] font-mono uppercase tracking-[0.15em] text-neutral-600 block">
            Since last
          </span>
          <span className="text-[11px] font-mono tabular-nums text-neutral-400 font-semibold">
            {timeSinceLast}
          </span>
        </div>
      </div>

      {/* Critical level alert bar */}
      {isCritical && (
        <div className="mt-2 flex items-center justify-center gap-2 py-1 rounded border border-red-500/20 bg-red-500/5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[9px] font-mono uppercase tracking-[0.3em] text-red-400/80">
            Critical Level — The Tray Is Filling
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        </div>
      )}
    </div>
  );
}

/** Format a duration like "2m 34s" or "1h 23m" */
function formatTimeSince(past, now) {
  const diffMs = now - past;
  if (diffMs < 0) return "just now";

  const secs = Math.floor(diffMs / 1000);
  if (secs < 60) return `${secs}s ago`;

  const minutes = Math.floor(secs / 60);
  if (minutes < 60) return `${minutes}m ${secs % 60}s ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h ago`;
}
