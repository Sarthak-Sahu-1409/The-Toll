// ─────────────────────────────────────────────────────────────
// Header — Name, live clock and the settings button
// ─────────────────────────────────────────────────────────────

import useNow from "../../utils/useNow";
import { formatDay, formatTime } from "../../utils/format";

/**
 * @param {{ settingsButtonRef: import("react").Ref, onOpenSettings: () => void }} props
 */
export default function Header({ settingsButtonRef, onOpenSettings }) {
  const now = useNow();

  return (
    <header className="flex h-16 items-center">
      <h1 className="text-lg font-semibold">The Toll</h1>
      <time dateTime={now.toISOString()} className="ml-auto text-sm text-chalk-dim">
        {formatDay(now)}, {formatTime(now)}
      </time>
      <button
        id="settings-open"
        ref={settingsButtonRef}
        onClick={onOpenSettings}
        aria-label="Email settings"
        className="-mr-3 ml-1 grid size-11 place-items-center rounded-lg text-chalk-dim transition-colors duration-150 hover:text-chalk"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[18px] fill-none stroke-current"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
      </button>
    </header>
  );
}
