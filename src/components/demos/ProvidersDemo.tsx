import { useState } from "react";
import { Options, Tour } from "./Tour";
import { useTour } from "./useTour";

export default function ProvidersDemo() {
  const t = useTour();
  const [provider, setProvider] = useState("Claude Code");
  return (
    <Tour id="providers">
      <strong>{t("mission")} · {t("goal")}</strong>
      <Options choices={["Claude Code", "Codex", "Gemini", "Kimi", "Local"]} selected={provider} onPick={setProvider} />
      <output>{provider} · {provider === "Claude Code" ? t("quota") : t("running")}</output>
    </Tour>
  );
}
