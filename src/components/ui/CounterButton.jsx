// ─────────────────────────────────────────────────────────────
// CounterButton — Dramatic, dread-inducing red button
// with orbital ring, smoke particles, and severity indicator
// ─────────────────────────────────────────────────────────────

import { useState, useCallback } from "react";
import useTollStore from "../../store/store";
import { SEVERITY_THRESHOLD, getSeverityTier } from "../../utils/constants";

/**
 * The central action element. Designed to feel heavy and consequential.
 * Features concentric rings, orbital dots, and severity-based color shifts.
 */
export default function CounterButton() {
  const increment = useTollStore((s) => s.increment);
  const count = useTollStore((s) => s.count);
  const [isPressed, setIsPressed] = useState(false);
  const [showFlash, setShowFlash] = useState(false);

  // Severity scale: shifts color from warning to critical
  const severity = Math.min(count / (SEVERITY_THRESHOLD * 2), 1);
  const tier = getSeverityTier(count);

  const handleClick = useCallback(() => {
    increment();
    setIsPressed(true);
    setShowFlash(true);
    setTimeout(() => setIsPressed(false), 350);
    setTimeout(() => setShowFlash(false), 500);
  }, [increment]);

  return (
    <div className="relative flex items-center justify-center">
      {/* Screen flash overlay */}
      {showFlash && (
        <div className="fixed inset-0 bg-red-600 pointer-events-none z-50 animate-screen-flash" />
      )}

      {/* Outer orbital ring 1 */}
      <div className="absolute w-56 h-56 rounded-full border border-red-500/10 animate-spin-slow">
        <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-red-500/40" />
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1 h-1 rounded-full bg-red-500/20" />
      </div>

      {/* Outer orbital ring 2 */}
      <div className="absolute w-64 h-64 rounded-full border border-red-500/5 animate-spin-slow-reverse">
        <span className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-red-400/30" />
      </div>

      {/* Severity arc — grows with count */}
      <svg className="absolute w-52 h-52" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="rgba(220, 38, 38, 0.08)"
          strokeWidth="0.5"
        />
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke={tier === "low" ? "rgba(220, 38, 38, 0.3)" : "rgba(239, 68, 68, 0.6)"}
          strokeWidth="1"
          strokeDasharray={`${severity * 289} 289`}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dasharray 0.8s ease-out, stroke 0.5s" }}
        />
      </svg>

      {/* Smoke particles (subtle, behind button) */}
      <div className="absolute pointer-events-none">
        <span className="absolute -left-6 bottom-2 w-3 h-3 rounded-full bg-neutral-400/10 blur-sm animate-smoke" />
        <span className="absolute left-4 bottom-0 w-2 h-2 rounded-full bg-neutral-500/10 blur-sm animate-smoke-2" />
        <span className="absolute -right-4 bottom-1 w-2.5 h-2.5 rounded-full bg-neutral-400/8 blur-sm animate-smoke-3" />
      </div>

      {/* Pulsing outer glow rings */}
      <span className="absolute w-44 h-44 rounded-full border border-red-500/10 animate-ping-slow" />
      <span className="absolute w-44 h-44 rounded-full border border-red-500/5 animate-ping-slow-2" />

      {/* Main button */}
      <button
        id="counter-button"
        onClick={handleClick}
        className={`
          relative cursor-pointer select-none touch-manipulation
          w-40 h-40 rounded-full
          border border-red-600/40
          shadow-[0_0_50px_rgba(220,38,38,0.25),0_0_100px_rgba(220,38,38,0.1),inset_0_1px_0_rgba(255,255,255,0.08)]
          hover:shadow-[0_0_70px_rgba(220,38,38,0.4),0_0_120px_rgba(220,38,38,0.15),inset_0_1px_0_rgba(255,255,255,0.12)]
          hover:scale-[1.03] active:scale-95
          transition-all duration-200 ease-out
          ${isPressed ? "animate-glitch" : ""}
        `}
        style={{
          background: `radial-gradient(circle at 40% 35%, 
            rgba(239, 68, 68, ${0.7 + severity * 0.3}) 0%, 
            rgba(153, 27, 27, 0.9) 50%, 
            rgba(69, 10, 10, 0.95) 100%)`,
        }}
      >
        {/* Inner shine */}
        <span className="absolute inset-2 rounded-full border border-red-400/10" />
        <span
          className="absolute inset-0 rounded-full opacity-30"
          style={{
            background:
              "radial-gradient(ellipse at 35% 25%, rgba(255,255,255,0.15) 0%, transparent 60%)",
          }}
        />

        {/* Button content */}
        <span className="relative flex flex-col items-center justify-center h-full gap-0.5">
          <span className="text-red-200/50 text-[9px] font-mono uppercase tracking-[0.35em]">
            I Smoked
          </span>
          <span className="text-white text-5xl font-mono font-bold tabular-nums leading-none drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            {count}
          </span>
          <span className="text-red-300/30 text-[8px] font-mono uppercase tracking-[0.2em] mt-1">
            {count === 1 ? "cigarette" : "cigarettes"}
          </span>
        </span>
      </button>
    </div>
  );
}
