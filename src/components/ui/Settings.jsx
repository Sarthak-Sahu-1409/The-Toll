// ─────────────────────────────────────────────────────────────
// Settings — Slide-in drawer for email accountability setup
// ─────────────────────────────────────────────────────────────

import { useState } from "react";
import useTollStore from "../../store/store";
import { EMAIL_COOLDOWN_MS } from "../../utils/constants";

/**
 * Settings panel that slides in from the right.
 * Handles EmailJS credentials, friend info, and self-copy email.
 *
 * @param {{ isOpen: boolean, onClose: () => void }} props
 */
export default function Settings({ isOpen, onClose }) {
  const {
    friendEmail, friendName, myEmail,
    ejsServiceId, ejsTemplateId, ejsPublicKey,
    lastEmailSentAt, emailStatus, emailStatusMsg,
    setFriendEmail, setFriendName, setMyEmail,
    setEjsServiceId, setEjsTemplateId, setEjsPublicKey,
    sendTestEmail,
  } = useTollStore();

  // Local draft state — only committed to store on blur/change
  const [localFriendEmail, setLocalFriendEmail] = useState(friendEmail);
  const [localFriendName, setLocalFriendName] = useState(friendName);
  const [localMyEmail, setLocalMyEmail] = useState(myEmail);
  const [localServiceId, setLocalServiceId] = useState(ejsServiceId);
  const [localTemplateId, setLocalTemplateId] = useState(ejsTemplateId);
  const [localPublicKey, setLocalPublicKey] = useState(ejsPublicKey);

  // Save all fields to store at once
  const save = () => {
    setFriendEmail(localFriendEmail.trim());
    setFriendName(localFriendName.trim() || "Vidyanshi");
    setMyEmail(localMyEmail.trim());
    setEjsServiceId(localServiceId.trim());
    setEjsTemplateId(localTemplateId.trim());
    setEjsPublicKey(localPublicKey.trim());
  };

  // Cooldown display
  const cooldownRemaining = (() => {
    if (!lastEmailSentAt) return null;
    const remaining = EMAIL_COOLDOWN_MS - (Date.now() - new Date(lastEmailSentAt).getTime());
    if (remaining <= 0) return null;
    const h = Math.floor(remaining / 3600000);
    const m = Math.floor((remaining % 3600000) / 60000);
    return `${h}h ${m}m`;
  })();

  const isConfigured = ejsServiceId && ejsTemplateId && ejsPublicKey && friendEmail;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <aside
        id="settings-drawer"
        className={`
          fixed top-0 right-0 h-full z-50
          w-full max-w-sm
          bg-neutral-950 border-l border-neutral-800/60
          flex flex-col
          transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800/50">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-[0.3em] text-neutral-400">
              Settings
            </h2>
            <p className="text-[9px] font-mono text-neutral-600 mt-0.5 tracking-wider">
              Accountability Email
            </p>
          </div>
          <button
            id="settings-close"
            onClick={onClose}
            className="w-7 h-7 rounded flex items-center justify-center text-neutral-500 hover:text-neutral-200 hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">

          {/* Status indicator */}
          {isConfigured && (
            <div className="flex items-center gap-2 py-2 px-3 rounded border border-neutral-800/60 bg-neutral-900/40">
              <span className={`w-1.5 h-1.5 rounded-full ${cooldownRemaining ? "bg-amber-500" : "bg-green-500"}`} />
              <span className="text-[9px] font-mono text-neutral-400 tracking-wider">
                {cooldownRemaining
                  ? `Cooldown active — next alert in ${cooldownRemaining}`
                  : "Ready to notify"}
              </span>
            </div>
          )}

          {/* Recipient */}
          <section>
            <SectionLabel>Who gets the email</SectionLabel>
            <FieldGroup>
              <Field
                id="settings-friend-name"
                label="Friend's name"
                value={localFriendName}
                onChange={setLocalFriendName}
                onBlur={save}
                placeholder="Vidyanshi"
              />
              <Field
                id="settings-friend-email"
                label="Friend's email"
                type="email"
                value={localFriendEmail}
                onChange={setLocalFriendEmail}
                onBlur={save}
                placeholder="vidyanshi@example.com"
              />
            </FieldGroup>
          </section>

          {/* Self-copy */}
          <section>
            <SectionLabel>Your email (CC copy)</SectionLabel>
            <FieldGroup>
              <Field
                id="settings-my-email"
                label="Your email"
                type="email"
                value={localMyEmail}
                onChange={setLocalMyEmail}
                onBlur={save}
                placeholder="sarthak@example.com"
              />
            </FieldGroup>
            <p className="text-[8px] font-mono text-neutral-700 mt-1.5 leading-relaxed">
              You'll receive a copy of every notification sent to {localFriendName || "your friend"}.
            </p>
          </section>

          {/* EmailJS credentials */}
          <section>
            <SectionLabel>EmailJS credentials</SectionLabel>
            <p className="text-[8px] font-mono text-neutral-700 mb-2.5 leading-relaxed">
              Create a free account at{" "}
              <a
                href="https://www.emailjs.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-500/70 underline"
              >
                emailjs.com
              </a>
              , connect your Gmail/Outlook, and paste the three IDs below.
            </p>
            <FieldGroup>
              <Field
                id="settings-service-id"
                label="Service ID"
                value={localServiceId}
                onChange={setLocalServiceId}
                onBlur={save}
                placeholder="service_xxxxxxx"
                mono
              />
              <Field
                id="settings-template-id"
                label="Template ID"
                value={localTemplateId}
                onChange={setLocalTemplateId}
                onBlur={save}
                placeholder="template_xxxxxxx"
                mono
              />
              <Field
                id="settings-public-key"
                label="Public Key"
                value={localPublicKey}
                onChange={setLocalPublicKey}
                onBlur={save}
                placeholder="xxxxxxxxxxxxxxxxxxxx"
                mono
              />
            </FieldGroup>
          </section>

          {/* EmailJS template guide */}
          <section>
            <SectionLabel>Email template setup</SectionLabel>
            <div className="space-y-1.5 text-[8px] font-mono text-neutral-600 leading-relaxed">
              <p>In your EmailJS template, use these variables:</p>
              <div className="mt-1.5 space-y-0.5 pl-2 border-l border-neutral-800">
                {[
                  ["Subject", "Sarthak is smoking his {{ordinal_today}} cigarette today"],
                  ["To Email", "{{to_email}}"],
                  ["CC Email", "{{cc_email}}"],
                  ["Body vars", "{{message}}, {{count_today}}, {{total_count}}"],
                  ["Stats", "{{money_burned}}, {{minutes_lost}}, {{tar_display}}"],
                  ["Date", "{{session_date}}"],
                ].map(([key, val]) => (
                  <div key={key} className="flex gap-2">
                    <span className="text-neutral-700 w-12 shrink-0">{key}</span>
                    <span className="text-neutral-500">{val}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-neutral-700">
                Set the template's <span className="text-neutral-500">To Email</span> field to <span className="text-neutral-500">{"{{to_email}}"}</span> and <span className="text-neutral-500">CC</span> to <span className="text-neutral-500">{"{{cc_email}}"}</span>.
              </p>
            </div>
          </section>

          {/* Test email */}
          <section>
            <SectionLabel>Test</SectionLabel>
            <button
              id="settings-test-email"
              onClick={() => { save(); sendTestEmail(); }}
              disabled={!isConfigured || emailStatus === "sending"}
              className={`
                w-full py-2 px-3 rounded border text-[10px] font-mono uppercase tracking-[0.2em]
                transition-all duration-150 cursor-pointer
                ${isConfigured
                  ? "border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
                  : "border-neutral-800 text-neutral-700 cursor-not-allowed"}
              `}
            >
              {emailStatus === "sending" ? "Sending…" : "Send test email"}
            </button>
            {emailStatusMsg && (
              <p className={`text-[9px] font-mono mt-1.5 ${
                emailStatus === "error" ? "text-red-500/70" : "text-green-500/70"
              }`}>
                {emailStatusMsg}
              </p>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-neutral-800/50">
          <p className="text-[7px] font-mono text-neutral-800 tracking-[0.25em] uppercase">
            Credentials stored locally • Never sent to any server
          </p>
        </div>
      </aside>
    </>
  );
}

// ── Sub-components ─────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <p className="text-[8px] font-mono uppercase tracking-[0.25em] text-neutral-600 mb-2">
      {children}
    </p>
  );
}

function FieldGroup({ children }) {
  return <div className="space-y-2">{children}</div>;
}

function Field({ id, label, value, onChange, onBlur, placeholder, type = "text", mono = false }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[8px] font-mono uppercase tracking-[0.2em] text-neutral-600 mb-1"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={`
          w-full px-3 py-1.5 rounded border border-neutral-800
          bg-neutral-900/60 text-neutral-300
          text-[10px] ${mono ? "font-mono" : "font-sans"}
          placeholder:text-neutral-700
          focus:outline-none focus:border-neutral-600 focus:bg-neutral-900
          transition-colors duration-150
        `}
      />
    </div>
  );
}
