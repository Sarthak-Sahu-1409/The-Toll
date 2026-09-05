// ─────────────────────────────────────────────────────────────
// GuiltTicker — Scrolling banner of guilt-inducing messages
// Tiers follow getSeverityTier so the ticker escalates in lockstep
// with the physics (gravity flip) and the danger meter
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";
import {
  MINUTES_LOST_PER_CIGARETTE,
  getSeverityTier,
} from "../../utils/constants";

const MESSAGES_LOW = [
  "EVERY CIGARETTE IS DOING DAMAGE",
  "YOUR LUNGS ARE WORKING OVERTIME",
  `${MINUTES_LOST_PER_CIGARETTE} MINUTES OF LIFE — GONE`,
  "THE TAR IS ACCUMULATING",
  "YOUR BODY IS KEEPING SCORE",
  "THIS ADDS UP FASTER THAN YOU THINK",
];

const MESSAGES_MED = [
  "⚠ THE TRAY IS FILLING UP ⚠",
  "YOU'RE ACCELERATING THE DAMAGE",
  "THAT MONEY COULD HAVE BEEN SOMETHING",
  "YOUR FUTURE SELF IS WATCHING",
  "THE COUGH WILL COME EVENTUALLY",
  "EVERY PACK IS A SMALL FUNERAL",
  "YOU CAN FEEL IT IN YOUR CHEST",
];

const MESSAGES_HIGH = [
  "◈ CRITICAL: DANGER LEVEL MAXED ◈",
  "YOU CAN'T OUTRUN THE CONSEQUENCES",
  "THE DAMAGE IS NO LONGER THEORETICAL",
  "THIS IS WHAT ADDICTION LOOKS LIKE",
  "YOUR BODY IS SCREAMING — ARE YOU LISTENING?",
  "THERE IS NO SAFE AMOUNT",
];

const TIER_MESSAGES = {
  low: MESSAGES_LOW,
  med: MESSAGES_MED,
  high: MESSAGES_HIGH,
};

const TIER_TEXT_COLOR = {
  low: "text-neutral-600/50",
  med: "text-amber-500/40",
  high: "text-red-500/50",
};

export default function GuiltTicker() {
  const count = useTollStore((s) => s.count);

  const tier = getSeverityTier(count);
  const textColor = TIER_TEXT_COLOR[tier];

  // Double the messages for seamless loop
  const tickerContent = [...TIER_MESSAGES[tier], ...TIER_MESSAGES[tier]];

  return (
    <div className="w-full overflow-hidden border-y border-neutral-800/30 py-1.5 bg-black/30">
      <div className="animate-ticker whitespace-nowrap flex">
        {tickerContent.map((msg, i) => (
          <span
            key={i}
            className={`inline-block px-8 text-[9px] font-mono tracking-[0.3em] uppercase ${textColor}`}
          >
            {msg}
          </span>
        ))}
      </div>
    </div>
  );
}
