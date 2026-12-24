// ─────────────────────────────────────────────────────────────
// The Toll — Zustand Store
// Manages cigarette count, history, localStorage persistence,
// and accountability email dispatch (fires after undo window)
// ─────────────────────────────────────────────────────────────

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEY, UNDO_WINDOW_MS } from "../utils/constants";
import { sendAccountabilityEmail } from "../utils/emailService";

/** One tab sends at a time, so two open tabs can't both email the same log */
const withEmailLock = (task) =>
  navigator.locks ? navigator.locks.request("the-toll-email", task) : task();

/** False once this log has been voided or emailed, in this tab or another */
function isPendingInStorage(loggedAt) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return !saved || JSON.parse(saved).state.pendingLog === loggedAt;
  } catch {
    return true; // storage is unavailable, so there are no other tabs to consult
  }
}

const useTollStore = create(
  persist(
    (set, get) => ({
      // ── Cigarette state ────────────────────────────────────
      /** Total cigarettes logged */
      count: 0,
      /** Array of ISO-8601 timestamps, one per logged cigarette */
      history: [],
      /** ISO timestamp of the most recent log, or null */
      lastLogged: null,
      /** Whether the user can currently undo the last action */
      canUndo: false,
      /**
       * ISO timestamp of a log that is still voidable or not yet emailed.
       * Persisted, so closing the app early can't skip the email.
       */
      pendingLog: null,

      // ── Email settings (persisted) ─────────────────────────
      /** Friend's email address */
      friendEmail: "",
      /** Friend's name */
      friendName: "Vidyanshi",
      /** Sarthak's email — gets a CC copy of every notification */
      myEmail: "",
      /** EmailJS Service ID */
      ejsServiceId: "",
      /** EmailJS Template ID */
      ejsTemplateId: "",
      /** EmailJS Public Key */
      ejsPublicKey: "",
      /** ISO timestamp of the last successfully sent email (cooldown anchor) */
      lastEmailSentAt: null,

      // ── Email UI feedback (NOT persisted) ─────────────────
      /**
       * "idle"     — no recent activity
       * "pending"  — waiting for undo window to close before sending
       * "sending"  — EmailJS call in flight
       * "sent"     — email went out this session
       * "cooldown" — within 6-hour cooldown window
       * "error"    — last send failed
       * "unconfigured" — credentials not set up yet
       */
      emailStatus: "idle",
      /** Human-readable description of the current email status */
      emailStatusMsg: "",

      // ── Internal timers (NOT persisted) ───────────────────
      _undoTimerId: null,
      _statusTimerId: null,

      // ── Actions ────────────────────────────────────────────

      /**
       * Log a cigarette.
       * 1. Increments count + history immediately.
       * 2. Opens the 5-second undo window.
       * 3. Schedules an email check for T+5s (fires only if not undone).
       */
      increment: () => {
        const now = new Date().toISOString();

        set((state) => ({
          count: state.count + 1,
          history: [...state.history, now],
          lastLogged: now,
          pendingLog: now,
        }));
        get()._openUndoWindow(now);
      },

      /**
       * Pick up a log that was still pending when the app last closed.
       * Inside its 5 seconds it can still be voided, after that it is emailed.
       */
      resumePendingLog: () => {
        const { pendingLog } = get();
        if (pendingLog) get()._openUndoWindow(pendingLog);
      },

      /**
       * Undo the most recent increment.
       * Cancels the timer that would have settled and emailed it.
       */
      undo: () => {
        const { canUndo, _undoTimerId } = get();
        if (!canUndo) return;

        clearTimeout(_undoTimerId);

        set((state) => {
          const newHistory = state.history.slice(0, -1);
          return {
            count: Math.max(0, state.count - 1),
            history: newHistory,
            lastLogged: newHistory.length
              ? newHistory[newHistory.length - 1]
              : null,
            canUndo: false,
            pendingLog: null,
            _undoTimerId: null,
          };
        });
        get()._setEmailStatus("idle");
      },

      /**
       * Full reset — clears everything (use with caution).
       * Email settings are preserved (they're your config, not data).
       */
      reset: () => {
        clearTimeout(get()._undoTimerId);

        set({
          count: 0,
          history: [],
          lastLogged: null,
          canUndo: false,
          pendingLog: null,
          _undoTimerId: null,
        });
        get()._setEmailStatus("idle");
      },

      // ── Email settings actions ─────────────────────────────

      setFriendEmail: (email) => set({ friendEmail: email }),
      setFriendName: (name) => set({ friendName: name }),
      setMyEmail: (email) => set({ myEmail: email }),
      setEjsServiceId: (v) => set({ ejsServiceId: v }),
      setEjsTemplateId: (v) => set({ ejsTemplateId: v }),
      setEjsPublicKey: (v) => set({ ejsPublicKey: v }),

      /**
       * Manually trigger a test email (from the Settings panel).
       * Bypasses cooldown, uses current count.
       */
      sendTestEmail: async () => {
        const state = get();
        const { _setEmailStatus } = state;
        if (!state.ejsServiceId || !state.ejsTemplateId || !state.ejsPublicKey) {
          _setEmailStatus("error", "EmailJS credentials not set.");
          return;
        }
        if (!state.friendEmail) {
          _setEmailStatus("error", "Friend's email not set.");
          return;
        }
        _setEmailStatus("sending", "Sending test…");
        try {
          await sendAccountabilityEmail({
            serviceId: state.ejsServiceId,
            templateId: state.ejsTemplateId,
            publicKey: state.ejsPublicKey,
            friendEmail: state.friendEmail,
            friendName: state.friendName,
            myEmail: state.myEmail,
            totalCount: Math.max(state.count, 1),
            history: state.history,
            loggedAt: new Date().toISOString(),
          });
          _setEmailStatus("sent", "Test email sent", 4000);
        } catch (err) {
          _setEmailStatus("error", err.message || "Send failed.");
        }
      },

      // ── Internal ───────────────────────────────────────────

      /** Every status change goes through here, so an old fade can't clear a newer status */
      _setEmailStatus: (emailStatus, emailStatusMsg = "", fadeAfterMs = 0) => {
        clearTimeout(get()._statusTimerId);
        set({
          emailStatus,
          emailStatusMsg,
          _statusTimerId: fadeAfterMs
            ? setTimeout(() => get()._setEmailStatus("idle"), fadeAfterMs)
            : null,
        });
      },

      /** Keep a log voidable for whatever is left of its window, then settle it */
      _openUndoWindow: (loggedAt) => {
        clearTimeout(get()._undoTimerId);

        const elapsed = Math.max(0, Date.now() - new Date(loggedAt));
        const remaining = UNDO_WINDOW_MS - elapsed;
        if (remaining <= 0) {
          get()._settle(loggedAt);
          return;
        }

        get()._setEmailStatus("pending", "Sending after undo window…");
        set({
          canUndo: true,
          _undoTimerId: setTimeout(() => get()._settle(loggedAt), remaining),
        });
      },

      /** The undo window has closed: the log is final and the email goes out */
      _settle: async (loggedAt) => {
        // Another tab got there first, so take its data before writing ours
        if (!isPendingInStorage(loggedAt)) await useTollStore.persist.rehydrate();
        set({ canUndo: false, _undoTimerId: null });
        await withEmailLock(() => get()._sendEmailFor(loggedAt));
      },

      /** Dispatches the accountability email for one log */
      _sendEmailFor: async (loggedAt) => {
        const { _setEmailStatus } = get();

        if (!isPendingInStorage(loggedAt)) {
          await useTollStore.persist.rehydrate();
          _setEmailStatus("idle");
          return;
        }

        const state = get();
        // A newer log may have replaced this one while it was sending
        const clearPending = () =>
          set((s) => (s.pendingLog === loggedAt ? { pendingLog: null } : {}));

        // Guard: credentials must be configured
        if (!state.ejsServiceId || !state.ejsTemplateId || !state.ejsPublicKey || !state.friendEmail) {
          clearPending();
          _setEmailStatus("unconfigured", "Set up email in Settings.");
          return;
        }

        // Send!
        _setEmailStatus("sending", `Notifying ${state.friendName}…`);
        try {
          await sendAccountabilityEmail({
            serviceId: state.ejsServiceId,
            templateId: state.ejsTemplateId,
            publicKey: state.ejsPublicKey,
            friendEmail: state.friendEmail,
            friendName: state.friendName,
            myEmail: state.myEmail,
            totalCount: state.count,
            history: state.history,
            loggedAt,
          });
          set({ lastEmailSentAt: new Date().toISOString() });
          _setEmailStatus("sent", `${state.friendName} has been notified`, 8000);
        } catch (err) {
          _setEmailStatus("error", err.message || "Email failed to send.");
        }
        clearPending();
      },
    }),
    {
      name: STORAGE_KEY,
      // Only persist the data we care about — not timers or transient UI state
      partialize: (state) => ({
        count: state.count,
        history: state.history,
        lastLogged: state.lastLogged,
        pendingLog: state.pendingLog,
        // Email settings & cooldown anchor
        friendEmail: state.friendEmail,
        friendName: state.friendName,
        myEmail: state.myEmail,
        ejsServiceId: state.ejsServiceId,
        ejsTemplateId: state.ejsTemplateId,
        ejsPublicKey: state.ejsPublicKey,
        lastEmailSentAt: state.lastEmailSentAt,
      }),
      // Reconcile count with history on hydration (multi-tab safety)
      merge: (persisted, current) => {
        const history = Array.isArray(persisted?.history) ? persisted.history : [];
        return { ...current, ...persisted, count: history.length };
      },
    }
  )
);

export default useTollStore;
