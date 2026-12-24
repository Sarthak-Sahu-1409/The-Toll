// ─────────────────────────────────────────────────────────────
// format.js — Display formatting shared by the UI
// ─────────────────────────────────────────────────────────────

import { CURRENCY } from "./constants";

export const formatMoney = (amount) => `${CURRENCY}${amount.toLocaleString("en-IN")}`;

export const formatMinutes = (minutes) =>
  minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

export const formatTar = (mg) => (mg >= 1000 ? `${(mg / 1000).toFixed(2)}g` : `${mg}mg`);

export const formatDay = (date) =>
  new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

/** Elapsed time like "34s", "2m 34s", "1h 23m" or "3d 2h" */
export function formatElapsed(past, now) {
  const secs = Math.max(0, Math.floor((now - new Date(past)) / 1000));
  if (secs < 60) return `${secs}s`;

  const minutes = Math.floor(secs / 60);
  if (minutes < 60) return `${minutes}m ${secs % 60}s`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m`;

  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/** How many timestamps fall on the local calendar day of `now` */
export function countOnDay(history, now) {
  const day = now.toDateString();
  return history.filter((ts) => new Date(ts).toDateString() === day).length;
}
