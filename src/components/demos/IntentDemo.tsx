import { useState } from "react";
import { Build, Options, Tour } from "./Tour";
import { useTour } from "./useTour";

export default function IntentDemo() {
  const t = useTour();
  const [goal, setGoal] = useState(t("goal"));
  const [scope, setScope] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <Tour id="intent">
      {saved ? (
        <>
          <output>✓ Spec #14 · {goal} · {scope}</output>
          <Build />
        </>
      ) : (
        <>
          <label className="grid gap-2 text-sm">Intent
            <input aria-label={t("message")} className="min-h-11 min-w-0 rounded-lg border border-border bg-surface-1 px-3 text-base"
              value={goal} onChange={event => { setGoal(event.target.value); setAccepted(false); }} />
          </label>
          <fieldset>
            <legend className="mb-2 text-sm">{t("question")}</legend>
            <Options choices={[t("all"), t("filtered")]} selected={scope} onPick={value => { setScope(value); setAccepted(false); }} />
          </fieldset>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5 shrink-0" checked={accepted} disabled={!scope || !goal.trim()} onChange={e => setAccepted(e.target.checked)} />
            {t("accept")} · C1 · {goal} {scope && "· " + scope}
          </label>
          <button type="button" className="min-h-11 rounded-xl bg-foreground px-4 text-sm font-semibold text-background disabled:opacity-40"
            disabled={!accepted} onClick={() => setSaved(true)}>{t("save")}</button>
        </>
      )}
    </Tour>
  );
}
