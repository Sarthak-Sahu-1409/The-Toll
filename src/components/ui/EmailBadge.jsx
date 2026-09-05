// ─────────────────────────────────────────────────────────────
// EmailBadge — Subtle status indicator for accountability emails
// Shows after each log: "Notifying Vidyanshi…", "📧 Notified",
// cooldown countdown, or "Set up email →"
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";

const STATUS_STYLES = {
  idle: null, // hidden
  pending: "text-neutral-600",
  sending: "text-amber-500/60 animate-pulse",
  sent: "text-green-500/70",
  cooldown: "text-neutral-600",
  error: "text-red-500/60",
  unconfigured: "text-neutral-700 underline cursor-pointer",
};

/**
 * @param {{ onOpenSettings: () => void }} props
 */
export default function EmailBadge({ onOpenSettings }) {
  const emailStatus = useTollStore((s) => s.emailStatus);
  const emailStatusMsg = useTollStore((s) => s.emailStatusMsg);

  if (emailStatus === "idle" || !emailStatusMsg) return null;

  const style = STATUS_STYLES[emailStatus] ?? "text-neutral-600";

  return (
    <button
      id="email-status-badge"
      onClick={emailStatus === "unconfigured" ? onOpenSettings : undefined}
      className={`
        text-[8px] font-mono tracking-[0.2em] uppercase
        transition-opacity duration-500
        ${style}
        ${emailStatus === "unconfigured" ? "cursor-pointer hover:text-neutral-500" : "cursor-default"}
      `}
    >
      {emailStatus === "pending" && "⏳ "}
      {emailStatus === "sending" && "📤 "}
      {emailStatus === "sent" && "📧 "}
      {emailStatus === "error" && "⚠ "}
      {emailStatus === "cooldown" && "⏱ "}
      {emailStatus === "unconfigured" && "⚙ "}
      {emailStatusMsg}
    </button>
  );
}
