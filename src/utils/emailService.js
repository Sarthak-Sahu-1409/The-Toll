// ─────────────────────────────────────────────────────────────
// emailService.js — EmailJS wrapper for accountability emails
//
// Reads credentials from the Zustand store (persisted in
// localStorage) so setup is fully in-browser, no .env needed.
//
// Call flow:
//   store.increment()
//     └─ after UNDO_WINDOW_MS → _settle() → _sendEmailFor()
//          └─ sendAccountabilityEmail()
// ─────────────────────────────────────────────────────────────

import emailjs from "@emailjs/browser";
import {
  PRICE_PER_CIGARETTE,
  MINUTES_LOST_PER_CIGARETTE,
  TAR_PER_CIGARETTE_MG,
  CURRENCY,
} from "./constants";
import { getMessageForCount, ordinal } from "./emailMessages";
import { countOnDay } from "./format";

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
 * @param {string}   params.friendEmail   — friend's email address
 * @param {string}   params.friendName    — friend's name, used in the message
 * @param {string}   params.myEmail       — Sarthak's email (CC copy)
 * @param {number}   params.totalCount    — all-time count (for message rotation)
 * @param {string[]} params.history       — full history array
 * @param {string}   params.loggedAt      — ISO time of the cigarette. The email can go out
 *                                          later, even the next day, so "today" means this day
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
  loggedAt,
}) {
  if (!serviceId || !templateId || !publicKey || !friendEmail) {
    throw new Error("EmailJS credentials or friend email not configured.");
  }

  // At least 1, so a test email sent on a clean day still reads properly
  const countToday = Math.max(1, countOnDay(history, new Date(loggedAt)));
  const moneyBurned = totalCount * PRICE_PER_CIGARETTE;
  const minutesLost = totalCount * MINUTES_LOST_PER_CIGARETTE;
  const tarMg = totalCount * TAR_PER_CIGARETTE_MG;
  const tarDisplay = tarMg >= 1000 ? `${(tarMg / 1000).toFixed(2)}g` : `${tarMg}mg`;

  const message = getMessageForCount(totalCount, friendName);
  const ordinalToday = ordinal(countToday);

  const sessionDate = new Date(loggedAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const templateParams = {
    // Recipients
    to_name: friendName,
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
