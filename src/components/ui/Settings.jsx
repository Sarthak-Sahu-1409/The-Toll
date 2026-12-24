// ─────────────────────────────────────────────────────────────
// Settings — Slide-in drawer for email accountability setup
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import useTollStore from "../../store/store";
import { formatTime } from "../../utils/format";

/** [EmailJS template field, what to put in it] */
const TEMPLATE_FIELDS = [
  ["Subject", "Sarthak is smoking his {{ordinal_today}} cigarette today"],
  ["To Email", "{{to_email}}"],
  ["CC Email", "{{cc_email}}"],
  ["Body", "{{message}}, {{count_today}}, {{total_count}}"],
  ["Stats", "{{money_burned}}, {{minutes_lost}}, {{tar_display}}"],
  ["Date", "{{session_date}}"],
];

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

  // Local draft state — only committed to store on blur/close
  const [localFriendEmail, setLocalFriendEmail] = useState(friendEmail);
  const [localFriendName, setLocalFriendName] = useState(friendName);
  const [localMyEmail, setLocalMyEmail] = useState(myEmail);
  const [localServiceId, setLocalServiceId] = useState(ejsServiceId);
  const [localTemplateId, setLocalTemplateId] = useState(ejsTemplateId);
  const [localPublicKey, setLocalPublicKey] = useState(ejsPublicKey);

  const closeRef = useRef(null);
  useEffect(() => {
    if (isOpen) closeRef.current?.focus();
  }, [isOpen]);

  // Save all fields to store at once
  const save = () => {
    setFriendEmail(localFriendEmail.trim());
    setFriendName(localFriendName.trim() || "Vidyanshi");
    setMyEmail(localMyEmail.trim());
    setEjsServiceId(localServiceId.trim());
    setEjsTemplateId(localTemplateId.trim());
    setEjsPublicKey(localPublicKey.trim());
  };

  const close = () => {
    save();
    onClose();
  };

  // On the document, so Escape works after a click on plain text in the drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  const isConfigured = ejsServiceId && ejsTemplateId && ejsPublicKey && friendEmail;
  const friend = localFriendName.trim() || "your friend";

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/60" onClick={close} />}

      <aside
        id="settings-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        inert={!isOpen}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-asphalt-deep transition-[translate] duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-chalk/10 pr-2 pl-5">
          <h2 id="settings-title" className="text-lg font-semibold">
            Email settings
          </h2>
          <button
            id="settings-close"
            ref={closeRef}
            onClick={close}
            aria-label="Close settings"
            className="grid size-11 place-items-center rounded-lg text-chalk-dim transition-colors duration-150 hover:text-chalk"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-[18px] fill-none stroke-current"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6">
          {isConfigured && (
            <p className="rounded-lg bg-asphalt px-4 py-3 text-sm">
              <span className="text-clear">Active.</span> {friendName} gets an email for every
              cigarette
              {lastEmailSentAt && `, last sent ${formatTime(lastEmailSentAt)}`}
            </p>
          )}

          <Section title="Who gets the email">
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
          </Section>

          <Section title="Your copy">
            <Field
              id="settings-my-email"
              label="Your email"
              type="email"
              value={localMyEmail}
              onChange={setLocalMyEmail}
              onBlur={save}
              placeholder="sarthak@example.com"
              hint={`You get a copy of every email sent to ${friend}`}
            />
          </Section>

          <Section title="EmailJS account">
            <p className="text-sm text-chalk-dim">
              Create a free account at{" "}
              <a
                href="https://www.emailjs.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-chalk underline underline-offset-4"
              >
                emailjs.com
              </a>
              , connect your Gmail or Outlook, and paste the three IDs below.
            </p>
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
              label="Public key"
              value={localPublicKey}
              onChange={setLocalPublicKey}
              onBlur={save}
              placeholder="xxxxxxxxxxxxxxxxxxxx"
              mono
            />
          </Section>

          <Section title="Email template">
            <p className="text-sm text-chalk-dim">
              Use these variables in your EmailJS template. To Email and CC Email must be set
              exactly as shown.
            </p>
            <dl className="space-y-2 text-[13px] leading-5">
              {TEMPLATE_FIELDS.map(([field, value]) => (
                <div key={field} className="flex gap-3">
                  <dt className="w-16 shrink-0 text-chalk-dim">{field}</dt>
                  <dd className="min-w-0 font-mono break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section title="Test">
            <p className="text-sm text-chalk-dim">
              This sends {friend} a real message that reads like a logged cigarette.
            </p>
            <button
              id="settings-test-email"
              onClick={() => {
                save();
                sendTestEmail();
              }}
              disabled={!isConfigured || emailStatus === "sending"}
              className="h-12 w-full rounded-lg bg-asphalt-raised font-medium transition-colors duration-150 hover:bg-[#45484b] disabled:cursor-not-allowed disabled:bg-asphalt disabled:text-chalk-dim"
            >
              {emailStatus === "sending" ? "Sending" : "Send test email"}
            </button>
            {emailStatus === "sent" && <p className="text-sm text-clear">Email sent</p>}
            {emailStatus === "error" && <p className="text-sm text-alert">{emailStatusMsg}</p>}
          </Section>

          <p className="border-t border-chalk/10 pt-4 text-sm text-chalk-dim">
            These details are saved in this browser and only used to send email through EmailJS.
          </p>
        </div>
      </aside>
    </>
  );
}

// ── Sub-components ─────────────────────────────────────────

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h3 className="font-medium">{title}</h3>
      {children}
    </section>
  );
}

function Field({ id, label, value, onChange, onBlur, placeholder, hint, type = "text", mono = false }) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm text-chalk-dim">
        {label}
      </label>
      {/* 16px text, or iOS zooms the page on focus */}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        aria-describedby={hintId}
        autoComplete="off"
        spellCheck={false}
        className={`h-11 w-full rounded-lg border border-chalk/20 bg-asphalt px-3 text-base placeholder:text-chalk-dim/60 ${
          mono ? "font-mono" : ""
        }`}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-chalk-dim">
          {hint}
        </p>
      )}
    </div>
  );
}
