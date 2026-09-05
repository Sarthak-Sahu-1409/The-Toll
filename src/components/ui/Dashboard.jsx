// ─────────────────────────────────────────────────────────────
// Dashboard — Premium clinical impact dashboard
// Financial, temporal, biological, and projected stats
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";
import {
  PRICE_PER_CIGARETTE,
  MINUTES_LOST_PER_CIGARETTE,
  TAR_PER_CIGARETTE_MG,
  CURRENCY,
} from "../../utils/constants";

/**
 * Multi-row stat dashboard with primary impact cards and
 * secondary projection cards. Each card has an icon, accent
 * color, and animated number.
 */
export default function Dashboard() {
  const count = useTollStore((s) => s.count);

  // ── Primary Stats ───────────────────────────────────────
  const moneyBurned = count * PRICE_PER_CIGARETTE;
  const minutesLost = count * MINUTES_LOST_PER_CIGARETTE;
  const tarMg = count * TAR_PER_CIGARETTE_MG;

  const hours = Math.floor(minutesLost / 60);
  const mins = minutesLost % 60;
  const timeDisplay = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  const tarDisplay = tarMg >= 1000 ? `${(tarMg / 1000).toFixed(2)}g` : `${tarMg}mg`;

  // ── Projected Stats ─────────────────────────────────────
  const dailyProjection = count * PRICE_PER_CIGARETTE; // today's cost so far
  const weeklyProjection = dailyProjection * 7;
  const monthlyProjection = dailyProjection * 30;
  const yearlyProjection = dailyProjection * 365;

  const primaryStats = [
    {
      id: "stat-money",
      icon: "💸",
      label: "Money Burned",
      value: `${CURRENCY}${moneyBurned.toLocaleString("en-IN")}`,
      sublabel: `${count} × ${CURRENCY}${PRICE_PER_CIGARETTE}`,
      accent: "red",
    },
    {
      id: "stat-time",
      icon: "⏳",
      label: "Life Lost",
      value: timeDisplay,
      sublabel: `${minutesLost.toLocaleString("en-IN")} total minutes`,
      accent: "amber",
    },
    {
      id: "stat-tar",
      icon: "🫁",
      label: "Tar Inhaled",
      value: tarDisplay,
      sublabel: "deposited in your lungs",
      accent: "orange",
    },
  ];

  const accentMap = {
    red: {
      border: "border-red-500/15",
      glow: "hover:shadow-[0_0_20px_rgba(239,68,68,0.08)]",
      value: "text-red-400",
      icon: "bg-red-500/10 text-red-400",
      bar: "bg-red-500/30",
    },
    amber: {
      border: "border-amber-500/15",
      glow: "hover:shadow-[0_0_20px_rgba(245,158,11,0.08)]",
      value: "text-amber-400",
      icon: "bg-amber-500/10 text-amber-400",
      bar: "bg-amber-500/30",
    },
    orange: {
      border: "border-orange-500/15",
      glow: "hover:shadow-[0_0_20px_rgba(249,115,22,0.08)]",
      value: "text-orange-400",
      icon: "bg-orange-500/10 text-orange-400",
      bar: "bg-orange-500/30",
    },
  };

  return (
    <div className="w-full max-w-2xl space-y-3">
      {/* ── Primary Impact Cards ─────────────────────────── */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {primaryStats.map((stat, i) => {
          const colors = accentMap[stat.accent];
          return (
            <div
              key={stat.id}
              id={stat.id}
              className={`
                animate-fade-in-delay-${i + 1}
                relative group rounded-lg border ${colors.border}
                bg-black/50 backdrop-blur-md
                px-2 py-2.5 sm:px-3.5 sm:py-3
                transition-all duration-500
                ${colors.glow}
              `}
            >
              {/* Top accent bar */}
              <span className={`absolute top-0 left-3 right-3 h-px ${colors.bar}`} />

              {/* Icon + Label row */}
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`w-5 h-5 rounded flex items-center justify-center text-[10px] ${colors.icon}`}>
                  {stat.icon}
                </span>
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                  {stat.label}
                </span>
              </div>

              {/* Value */}
              <p className={`text-sm sm:text-xl font-mono font-bold tabular-nums ${colors.value} leading-none`}>
                {stat.value}
              </p>

              {/* Sub-label */}
              <p className="text-[9px] font-mono text-neutral-600 mt-1.5">
                {stat.sublabel}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── Projection Row ───────────────────────────────── */}
      <div className="animate-fade-in-delay-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Today", value: `${CURRENCY}${dailyProjection.toLocaleString("en-IN")}` },
          { label: "Weekly", value: `${CURRENCY}${weeklyProjection.toLocaleString("en-IN")}` },
          { label: "Monthly", value: `${CURRENCY}${monthlyProjection.toLocaleString("en-IN")}` },
          { label: "Yearly", value: `${CURRENCY}${yearlyProjection.toLocaleString("en-IN")}` },
        ].map((proj) => (
          <div
            key={proj.label}
            className="
              rounded border border-neutral-800/60
              bg-neutral-950/60 backdrop-blur-sm
              px-2 py-1.5 sm:px-2.5 sm:py-2 text-center
              transition-all duration-300
              hover:border-neutral-700/60
            "
          >
            <p className="text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-600 mb-0.5">
              {proj.label}
            </p>
            <p className="text-xs font-mono font-semibold tabular-nums text-neutral-400">
              {proj.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
