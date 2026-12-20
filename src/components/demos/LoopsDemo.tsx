import { useState } from "react";
import { Options, Tour } from "./Tour";
import { useTour } from "./useTour";

// Keep old links to #demo-loops working after the retirement of the loop editor.
export default function LoopsDemo() {
  const t = useTour();
  const [step, setStep] = useState(0);
  const actions = [t("proof"), t("review"), t("approve")];
  return (
    <Tour id="loops">
      <strong>Live · Spec #14 · C1 · {t("goal")}</strong>
      <div aria-live="polite" className="grid gap-2">
        {step >= 1 && <code>✓ C1 · orders.csv.test.ts · 12/12</code>}
        {step >= 2 && <p>✓ {t("review")} · 0 ✕</p>}
        {step === 3 && <p>✓ {t("draft")}</p>}
      </div>
      {step < 3 && <Options choices={[actions[step]]} onPick={() => setStep(step + 1)} />}
    </Tour>
  );
}
