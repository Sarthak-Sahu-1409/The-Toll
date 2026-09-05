// ─────────────────────────────────────────────────────────────
// emailService.js — EmailJS wrapper for accountability emails
//
// Reads credentials from the Zustand store (persisted in
// localStorage) so setup is fully in-browser, no .env needed.
//
// Call flow:
//   store.increment()
//     └─ after UNDO_WINDOW_MS → maybeSendEmail()
//          └─ cooldown check → sendAccountabilityEmail()
// ─────────────────────────────────────────────────────────────

import emailjs from "@emailjs/browser";
import {
  PRICE_PER_CIGARETTE,
  MINUTES_LOST_PER_CIGARETTE,
  TAR_PER_CIGARETTE_MG,
  CURRENCY,
} from "./constants";
import { getMessageForCount, ordinal } from "./emailMessages";

/**
 * Counts how many timestamps in history fall on today's local date.
 * @param {string[]} history — array of ISO-8601 timestamps
 * @returns {number}
 */
function todayCount(history) {
  const today = new Date().toDateString();
  return history.filter((ts) => new Date(ts).toDateString() === today).length;
}

/**
 * Formats minutes as "2h 4m" or "22m".
 */
function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/**
 * Sends the accountability email via EmailJS.
 *
 * @param {object} params
 * @param {string}   params.serviceId     — EmailJS Service ID
 * @param {string}   params.templateId    — EmailJS Template ID
 * @param {string}   params.publicKey     — EmailJS Public Key
 * @param {string}   params.friendEmail   — Vidyanshi's email address
 * @param {string}   params.friendName    — "Vidyanshi" (or whatever)
 * @param {string}   params.myEmail       — Sarthak's email (CC copy)
 * @param {number}   params.totalCount    — all-time count (for message rotation)
 * @param {string[]} params.history       — full history array
 * @returns {Promise<void>}
 */
export async function sendAccountabilityEmail({
  serviceId,
  templateId,
  publicKey,
  friendEmail,
  friendName,
  myEmail,
  totalCount,
  history,
}) {
  if (!serviceId || !templateId || !publicKey || !friendEmail) {
    throw new Error("EmailJS credentials or friend email not configured.");
  }

  const countToday = todayCount(history);
  const moneyBurned = totalCount * PRICE_PER_CIGARETTE;
  const minutesLost = totalCount * MINUTES_LOST_PER_CIGARETTE;
  const tarMg = totalCount * TAR_PER_CIGARETTE_MG;
  const tarDisplay = tarMg >= 1000 ? `${(tarMg / 1000).toFixed(2)}g` : `${tarMg}mg`;

  const message = getMessageForCount(totalCount);
  const ordinalToday = ordinal(countToday);

  const sessionDate = new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const templateParams = {
    // Recipients
    to_name: friendName || "Vidyanshi",
    to_email: friendEmail,
    cc_email: myEmail || "",          // CC to Sarthak (configure in template)

    // Subject parts
    ordinal_today: ordinalToday,      // e.g. "3rd"

    // Body content
    message,                           // the rotating creative message
    count_today: countToday,           // number for display
    total_count: totalCount,

    // Stats
    money_burned: `${CURRENCY}${moneyBurned.toLocaleString("en-IN")}`,
    minutes_lost: `${minutesLost} min (${formatMinutes(minutesLost)})`,
    tar_display: tarDisplay,

    // Timestamp
    session_date: sessionDate,
  };

  await emailjs.send(serviceId, templateId, templateParams, { publicKey });
}
