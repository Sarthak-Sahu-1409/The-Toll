// ─────────────────────────────────────────────────────────────
// TollStatus — Time since the last cigarette and the danger lamps,
// one lamp per cigarette smoked today
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";
import { SEVERITY_THRESHOLD, getSeverityTier } from "../../utils/constants";
import { countOnDay, formatElapsed } from "../../utils/format";
import useNow from "../../utils/useNow";

const MAX_DANGER = SEVERITY_THRESHOLD * 2;

export default function TollStatus() {
  const history = useTollStore((s) => s.history);
  const lastLogged = useTollStore((s) => s.lastLogged);
  const now = useNow();

  const smokedToday = countOnDay(history, now);
  const tier = getSeverityTier(smokedToday);
  const danger = Math.min(smokedToday, MAX_DANGER);
  const lampOn = tier === "high" ? "bg-alert" : "bg-signal";

  return (
    <section aria-label="Status">
      <div className="flex items-end justify-between gap-4 max-[22.5rem]:flex-col max-[22.5rem]:items-start lg:block">
        <div>
          <p className="text-[32px] leading-10 font-medium whitespace-nowrap lg:text-7xl lg:leading-20 lg:tracking-tight">
            {lastLogged ? formatElapsed(lastLogged, now) : "No toll yet"}
          </p>
          <p className="text-chalk-dim lg:text-lg">
            {lastLogged ? "since the last one" : "Keep it that way"}
          </p>
        </div>

        <div
          role="meter"
          aria-label="Danger today"
          aria-valuemin={0}
          aria-valuemax={MAX_DANGER}
          aria-valuenow={danger}
          aria-valuetext={`${danger} of ${MAX_DANGER}`}
          className="shrink-0 lg:mt-6 lg:flex lg:items-center lg:gap-4"
        >
          <div className="mb-1 flex justify-end gap-1 max-[22.5rem]:justify-start lg:mb-0">
            {Array.from({ length: MAX_DANGER }, (_, i) => (
              <span
                key={i}
                className={`h-4 w-2 rounded-sm transition-colors duration-300 ${
                  i < danger ? lampOn : "bg-asphalt-raised"
                }`}
              />
            ))}
          </div>
          <p className="text-right text-chalk-dim max-[22.5rem]:text-left">
            Danger {danger} of {MAX_DANGER} today
          </p>
        </div>
      </div>

      {tier !== "low" && (
        <p className={`mt-3 ${tier === "high" ? "text-alert" : "text-signal"}`}>
          {tier === "high"
            ? `Critical level, ${smokedToday} smoked today`
            : "Critical level, the bill is growing"}
        </p>
      )}
    </section>
  );
}
