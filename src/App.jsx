// ─────────────────────────────────────────────────────────────
// App.jsx — Root component for The Toll
// Every cigarette prints a bill. Phones get one scrolling column
// with the log button pinned; wide screens put the printer beside it.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import Header from "./components/ui/Header";
import TollStatus from "./components/ui/TollStatus";
import Receipt from "./components/ui/Receipt";
import LogAction from "./components/ui/LogAction";
import RecentLog from "./components/ui/RecentLog";
import HealthFacts from "./components/ui/HealthFacts";
import Settings from "./components/ui/Settings";

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButtonRef = useRef(null);

  const openSettings = () => setSettingsOpen(true);
  const closeSettings = () => setSettingsOpen(false);

  // Return focus to the settings button once the page is interactive again
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !settingsOpen) settingsButtonRef.current?.focus();
    wasOpen.current = settingsOpen;
  }, [settingsOpen]);

  return (
    <>
      <div
        inert={settingsOpen}
        className="mx-auto max-w-md px-5 pb-40 lg:max-w-5xl lg:px-8 lg:pb-16"
      >
        <Header settingsButtonRef={settingsButtonRef} onOpenSettings={openSettings} />

        <main className="grid gap-y-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_auto_1fr] lg:gap-x-20 lg:gap-y-8 lg:pt-10">
          <TollStatus />

          <div className="lg:col-start-2 lg:row-span-3 lg:row-start-1">
            <Receipt />
          </div>

          <LogAction onOpenSettings={openSettings} />

          <div className="space-y-8">
            <RecentLog />
            <HealthFacts />
          </div>
        </main>
      </div>

      <Settings isOpen={settingsOpen} onClose={closeSettings} />
    </>
  );
}
