// ─────────────────────────────────────────────────────────────
// The Toll — Zustand Store
// Manages cigarette count, history, localStorage persistence,
// and accountability email dispatch (fires after undo window)
// ─────────────────────────────────────────────────────────────

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_KEY, UNDO_WINDOW_MS, EMAIL_COOLDOWN_MS } from "../utils/constants";
import { sendAccountabilityEmail } from "../utils/emailService";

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

      // ── Email settings (persisted) ─────────────────────────
      /** Vidyanshi's email address */
      friendEmail: "",
      /** Vidyanshi's name */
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
      _emailTimerId: null,

      // ── Actions ────────────────────────────────────────────

      /**
       * Log a cigarette.
       * 1. Increments count + history immediately.
       * 2. Opens the 5-second undo window.
       * 3. Schedules an email check for T+5s (fires only if not undone).
       */
      increment: () => {
        const now = new Date().toISOString();

        // Cancel any outstanding timers from a previous increment
        const { _undoTimerId, _emailTimerId } = get();
        if (_undoTimerId) clearTimeout(_undoTimerId);
        if (_emailTimerId) clearTimeout(_emailTimerId);

        // Undo window timer
        const undoTimerId = setTimeout(() => {
          set({ canUndo: false, _undoTimerId: null });
        }, UNDO_WINDOW_MS);

        // Email timer — fires at the same moment the undo window closes.
        // If undo() is called first, this timer is cancelled.
        const emailTimerId = setTimeout(() => {
          get()._triggerEmail();
        }, UNDO_WINDOW_MS);

        set((state) => ({
          count: state.count + 1,
          history: [...state.history, now],
          lastLogged: now,
          canUndo: true,
          emailStatus: "pending",
          emailStatusMsg: "Sending after undo window…",
          _undoTimerId: undoTimerId,
          _emailTimerId: emailTimerId,
        }));
      },

      /**
       * Undo the most recent increment.
       * Cancels both the undo expiry timer AND the pending email timer.
       */
      undo: () => {
        const { canUndo, _undoTimerId, _emailTimerId } = get();
        if (!canUndo) return;

        if (_undoTimerId) clearTimeout(_undoTimerId);
        if (_emailTimerId) clearTimeout(_emailTimerId);

        set((state) => {
          const newHistory = state.history.slice(0, -1);
          return {
            count: Math.max(0, state.count - 1),
            history: newHistory,
            lastLogged: newHistory.length
              ? newHistory[newHistory.length - 1]
              : null,
            canUndo: false,
            emailStatus: "idle",
            emailStatusMsg: "",
            _undoTimerId: null,
            _emailTimerId: null,
          };
        });
      },

      /**
       * Full reset — clears everything (use with caution).
       * Email settings are preserved (they're your config, not data).
       */
      reset: () => {
        const { _undoTimerId, _emailTimerId } = get();
        if (_undoTimerId) clearTimeout(_undoTimerId);
        if (_emailTimerId) clearTimeout(_emailTimerId);

        set({
          count: 0,
          history: [],
          lastLogged: null,
          canUndo: false,
          emailStatus: "idle",
          emailStatusMsg: "",
          _undoTimerId: null,
          _emailTimerId: null,
        });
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
        if (!state.ejsServiceId || !state.ejsTemplateId || !state.ejsPublicKey) {
          set({ emailStatus: "error", emailStatusMsg: "EmailJS credentials not set." });
          return;
        }
        if (!state.friendEmail) {
          set({ emailStatus: "error", emailStatusMsg: "Friend's email not set." });
          return;
        }
        set({ emailStatus: "sending", emailStatusMsg: "Sending test…" });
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
          });
          set({ emailStatus: "sent", emailStatusMsg: "Test email sent! ✓" });
          setTimeout(() => set({ emailStatus: "idle", emailStatusMsg: "" }), 4000);
        } catch (err) {
          set({ emailStatus: "error", emailStatusMsg: err.message || "Send failed." });
        }
      },

      // ── Internal ───────────────────────────────────────────

      /**
       * Called by the email timer (after the undo window closes).
       * Checks cooldown then dispatches email.
       */
      _triggerEmail: async () => {
        const state = get();
        set({ _emailTimerId: null });

        // Guard: credentials must be configured
        if (!state.ejsServiceId || !state.ejsTemplateId || !state.ejsPublicKey || !state.friendEmail) {
          set({ emailStatus: "unconfigured", emailStatusMsg: "Set up email in ⚙ Settings." });
          return;
        }

        // Guard: cooldown check
        if (
          state.lastEmailSentAt &&
          Date.now() - new Date(state.lastEmailSentAt).getTime() < EMAIL_COOLDOWN_MS
        ) {
          const remainingMs =
            EMAIL_COOLDOWN_MS - (Date.now() - new Date(state.lastEmailSentAt).getTime());
          const remainingH = Math.floor(remainingMs / 3600000);
          const remainingM = Math.floor((remainingMs % 3600000) / 60000);
          set({
            emailStatus: "cooldown",
            emailStatusMsg: `Next alert in ${remainingH}h ${remainingM}m`,
          });
          return;
        }

        // Send!
        set({ emailStatus: "sending", emailStatusMsg: "Notifying Vidyanshi…" });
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
          });
          const sentAt = new Date().toISOString();
          set({
            lastEmailSentAt: sentAt,
            emailStatus: "sent",
            emailStatusMsg: "Vidyanshi has been notified 📧",
          });
          // Fade the badge after 8 seconds
          setTimeout(
            () => set({ emailStatus: "idle", emailStatusMsg: "" }),
            8000
          );
        } catch (err) {
          set({
            emailStatus: "error",
            emailStatusMsg: err.message || "Email failed to send.",
          });
        }
      },
    }),
    {
      name: STORAGE_KEY,
      // Only persist the data we care about — not timers or transient UI state
      partialize: (state) => ({
        count: state.count,
        history: state.history,
        lastLogged: state.lastLogged,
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
