// ─────────────────────────────────────────────────────────────
// emailMessages.js — Rotating guilt-trip messages for the friend
// Rotates by (totalCount % MESSAGES.length) so each cigarette
// gets a different one. All ≤ 30 words.
// {friend} becomes the friend's name from Settings.
// ─────────────────────────────────────────────────────────────

export const ACCOUNTABILITY_MESSAGES = [
  // 0
  "{friend}, I did it again. I know exactly what you're going to say and honestly I deserve every word of it. Please don't go easy on me.",

  // 1
  "Hey. It's me. I smoked. I'm not proud. You don't have to be nice about this — in fact, please don't be. Call me.",

  // 2
  "{friend}, filing a formal incident report: Subject — Sarthak, self-inflicted. Requesting immediate verbal intervention. Sternness level: maximum. Kindness level: optional.",

  // 3
  "This is an automated SOS from Sarthak's lungs. Another cigarette just happened. {friend}, you are the last line of defense. Please respond.",

  // 4
  "{friend} — don't be angry. Be disappointed. Anger fades. Disappointment lingers. Sarthak needs the lingering kind right now.",

  // 5
  "Breaking: Sarthak smoked again. Experts say a strongly worded call from {friend} is the only known cure. Please administer immediately.",

  // 6
  "He KNOWS it's 11 minutes of his life. He knows about the tar. He pressed the button anyway. {friend}, he needs to hear your voice.",

  // 7
  "Sarthak's future self is furious and currently has no voice. {friend}, please be his future self's spokesperson. Urgently.",

  // 8
  "{friend}, the ashtray got heavier. The counter climbed. Somewhere a lung cried. Your turn to make him feel something about it.",

  // 9
  "Alert: Sarthak-level emergency detected. One cigarette consumed, zero remorse visible. {friend}, please supply the remorse. He's fresh out.",
];

/**
 * Returns the message for a given total cigarette count.
 * Rotates deterministically so the same count always gets the same message.
 */
export function getMessageForCount(totalCount, friendName) {
  const message = ACCOUNTABILITY_MESSAGES[totalCount % ACCOUNTABILITY_MESSAGES.length];
  return message.replaceAll("{friend}", () => friendName);
}

/**
 * Returns the ordinal string for a number: 1 → "1st", 2 → "2nd", etc.
 */
export function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
