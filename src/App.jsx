// ─────────────────────────────────────────────────────────────
// App.jsx — Root component for The Toll
// Premium dark clinical layout with CRT overlays
// ─────────────────────────────────────────────────────────────

import { useState } from "react";
import Scene from "./components/canvas/Scene";
import CounterButton from "./components/ui/CounterButton";
import Dashboard from "./components/ui/Dashboard";
import UndoToast from "./components/ui/UndoToast";
import GuiltTicker from "./components/ui/GuiltTicker";
import SessionInfo from "./components/ui/SessionInfo";
import RecentLog from "./components/ui/RecentLog";
import Settings from "./components/ui/Settings";
import EmailBadge from "./components/ui/EmailBadge";

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="scanlines vignette">
      {/* CRT noise overlay (own element — pseudo-elements are shared) */}
      <div className="noise" aria-hidden="true" />

      {/* ── Background: 3D Physics Canvas ──────────────── */}
      <Scene />

      {/* ── Foreground: HTML UI Overlay ────────────────── */}
      <div
        id="ui-overlay"
        className="
          fixed inset-0 z-10
          flex flex-col
          pointer-events-none
        "
      >
        {/* ── Top Section: Header ─────────────────────── */}
        <div className="pointer-events-auto px-3 sm:px-6 pt-4 pb-2 flex flex-col items-center gap-2">
          {/* Title row — gear icon sits at the right end */}
          <header className="w-full max-w-2xl flex items-start justify-between">
            <div className="flex-1 text-center">
              <h1 className="text-lg font-mono font-bold tracking-[0.6em] uppercase text-neutral-500/70 animate-fade-in">
                The Toll
              </h1>
              <div className="flex items-center justify-center gap-2 sm:gap-3 mt-0.5">
                <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-neutral-700" />
                <p className="text-[7px] sm:text-[8px] font-mono text-neutral-700 tracking-[0.25em] sm:tracking-[0.4em] uppercase animate-fade-in-delay-1">
                  Cigarette Impact Monitor
                </p>
                <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-neutral-700" />
              </div>
            </div>

            {/* Settings gear */}
            <button
              id="settings-open"
              onClick={() => setSettingsOpen(true)}
              title="Email notification settings"
              className="
                mt-0.5 w-7 h-7 rounded flex items-center justify-center
                text-neutral-700 hover:text-neutral-400
                hover:bg-neutral-800/50
                transition-colors duration-150 cursor-pointer
                text-sm font-mono
              "
            >
              ⚙
            </button>
          </header>

          {/* Session info bar */}
          <SessionInfo />

          {/* Email status badge */}
          <EmailBadge onOpenSettings={() => setSettingsOpen(true)} />
        </div>

        {/* ── Guilt Ticker ────────────────────────────── */}
        <div className="pointer-events-none">
          <GuiltTicker />
        </div>

        {/* ── Center: Button + Side panels ────────────── */}
        <div className="flex-1 flex items-center justify-center pointer-events-none px-3 sm:px-6">
          <div className="w-full max-w-4xl flex items-center justify-center gap-8">
            {/* Left panel: Recent activity */}
            <div className="hidden lg:block flex-1 pointer-events-auto max-w-52">
              <RecentLog />
            </div>

            {/* Center: The Counter Button */}
            <div className="pointer-events-auto flex flex-col items-center animate-fade-in-delay-2">
              <CounterButton />
            </div>

            {/* Right panel: placeholder for symmetry + additional info */}
            <div className="hidden lg:flex flex-1 flex-col items-end gap-3 pointer-events-auto max-w-52">
              {/* Biological impact mini-card */}
              <BiologicalNote />
            </div>
          </div>
        </div>

        {/* ── Bottom: Dashboard ───────────────────────── */}
        <div className="pointer-events-auto px-3 sm:px-6 pb-4 flex flex-col items-center gap-2">
          <Dashboard />

          {/* Footer stamp */}
          <p className="text-[7px] font-mono text-neutral-800 tracking-[0.3em] uppercase mt-1">
            Data persisted locally • No tracking data leaves your device
          </p>
        </div>
      </div>

      {/* ── Undo Toast ────────────────────────────────── */}
      <UndoToast />

      {/* ── Settings Drawer ───────────────────────────── */}
      <Settings isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

/**
 * Small informational card shown on the right side.
 * Provides context about what smoking does biologically.
 */
function BiologicalNote() {
  return (
    <div className="animate-fade-in-delay-3 w-full rounded-lg border border-neutral-800/30 bg-neutral-950/40 backdrop-blur-sm px-4 py-3">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500/50" />
        <span className="text-[8px] font-mono uppercase tracking-[0.25em] text-neutral-600">
          Did you know?
        </span>
      </div>
      <p className="text-[9px] font-mono text-neutral-500 leading-relaxed">
        Each cigarette releases over <span className="text-red-400/80">7,000 chemicals</span> into
        your body. At least <span className="text-red-400/80">70</span> are known to cause cancer.
      </p>
      <div className="mt-2 pt-2 border-t border-neutral-800/30">
        <p className="text-[8px] font-mono text-neutral-600 leading-relaxed">
          Within <span className="text-amber-400/70">20 minutes</span> of quitting, your heart rate
          drops. Within <span className="text-amber-400/70">12 hours</span>, carbon monoxide levels
          normalize.
        </p>
      </div>
    </div>
  );
}
