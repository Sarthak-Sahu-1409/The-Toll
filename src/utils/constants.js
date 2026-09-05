// ─────────────────────────────────────────────────────────────
// The Toll — Configuration Constants
// ─────────────────────────────────────────────────────────────

/** Price per cigarette in ₹ (INR) */
export const PRICE_PER_CIGARETTE = 22;

/** Estimated minutes of life lost per cigarette (medical consensus ~11 min) */
export const MINUTES_LOST_PER_CIGARETTE = 11;

/** Average tar deposited per cigarette in milligrams */
export const TAR_PER_CIGARETTE_MG = 12;

/** Duration (ms) the undo button remains available after logging (5 s per PRD) */
export const UNDO_WINDOW_MS = 5000;

/** Minimum gap (ms) between accountability emails — 6 hours */
export const EMAIL_COOLDOWN_MS = 6 * 60 * 60 * 1000;

/** Severity escalates past this count, and again past 2× this count */
export const SEVERITY_THRESHOLD = 5;

/** Default gravity vector (downward — butts always fall into the tray) */
export const GRAVITY_NORMAL = [0, -9.81, 0];

/**
 * Severity tier for a given count — shared by every widget that escalates
 * with the count so the thresholds never desync:
 *  "low"  — count ≤ SEVERITY_THRESHOLD
 *  "med"  — count > threshold (critical level active), up to threshold × 2
 *  "high" — count > threshold × 2 (danger meter and severity arc pinned)
 */
export const getSeverityTier = (count) =>
  count > SEVERITY_THRESHOLD * 2
    ? "high"
    : count > SEVERITY_THRESHOLD
      ? "med"
      : "low";

/** Background black of the 3D scene — keep in sync with --toll-bg in index.css */
export const SCENE_BACKGROUND = "#0a0a0a";

/** Currency symbol */
export const CURRENCY = "₹";

/** localStorage key for persisted state */
export const STORAGE_KEY = "the-toll-state";
