import { useState, type ReactNode } from "react";
import { Monitor } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DEMO_COPY, type DemoId } from "@/lib/demo-copy";
import { useTour } from "./useTour";

export function Tour({ id, children }: { id: DemoId; children: ReactNode }) {
  const { languageId } = useI18n();
  const t = useTour();
  const copy = DEMO_COPY[languageId];
  return (
    <section data-tour={id} aria-label={copy.tabs[id].label} className="overflow-hidden rounded-2xl border border-border bg-surface-1 shadow-xl">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3 text-xs font-medium">
        <Monitor className="size-4 shrink-0" />
        <span>Desktop 4</span>
        <span className="ml-auto text-right text-muted-foreground">{t("sample")}</span>
      </div>
      <div className="grid min-h-80 items-center bg-gradient-to-br from-surface-2/70 to-background px-4 py-8 sm:min-h-[25rem] sm:px-8">
        <div className="mx-auto grid w-full min-w-0 max-w-xl gap-5 rounded-xl border border-border bg-background p-5 shadow-sm [overflow-wrap:anywhere] sm:p-7">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">acme-storefront · {copy.tabs[id].label}</div>
          {children}
        </div>
      </div>
    </section>
  );
}

export function Options({ choices, onPick, selected }: {
  choices: readonly string[];
  onPick: (choice: string) => void;
  selected?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {choices.map(choice => (
        <button key={choice} type="button" aria-pressed={selected === undefined ? undefined : selected === choice}
          onClick={() => onPick(choice)}
          className="min-h-11 rounded-xl border border-border bg-surface-1 px-4 py-2 text-sm font-medium hover:border-foreground focus-visible:ring-2 aria-pressed:bg-foreground aria-pressed:text-background">
          {choice}
        </button>
      ))}
    </div>
  );
}

export function Build() {
  const t = useTour();
  const [mode, setMode] = useState("");
  return (
    <>
      <Options choices={[t("live"), t("rail")]} onPick={setMode} selected={mode} />
      {mode && <output>{mode === t("rail") ? "Supervisor · 30 min · $5" : "Live"} · {t("running")}<br />{t("plan")}</output>}
    </>
  );
}
