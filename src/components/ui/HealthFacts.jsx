// ─────────────────────────────────────────────────────────────
// HealthFacts — What a cigarette does, and what quitting undoes
// ─────────────────────────────────────────────────────────────

import useTollStore from "../../store/store";

export default function HealthFacts() {
  const friendName = useTollStore((s) => s.friendName);

  return (
    <section className="space-y-3 text-chalk-dim lg:max-w-md">
      <h2 className="font-medium text-chalk">Did you know?</h2>
      <p>
        Each cigarette releases over 7,000 chemicals into your body. At least 70 are known to
        cause cancer.
      </p>
      <p>
        Within 20 minutes of quitting, your heart rate drops. Within 12 hours, carbon monoxide
        levels normalize.
      </p>
      <p className="border-t border-chalk/10 pt-3 text-sm">
        Your log is saved on this device. Once email is set up, each cigarette also sends{" "}
        {friendName} your count and totals through EmailJS.
      </p>
    </section>
  );
}
