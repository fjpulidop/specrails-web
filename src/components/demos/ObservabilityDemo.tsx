import { useState } from "react";
import { Options, Tour } from "./Tour";
import { useTour } from "./useTour";

export default function ObservabilityDemo() {
  const t = useTour();
  const [period, setPeriod] = useState("7d");
  const [action, setAction] = useState("");
  return (
    <Tour id="observability">
      <Options choices={["7d", "30d", "90d"]} selected={period} onPick={setPeriod} />
      <output className="text-3xl font-semibold tabular-nums">{period === "7d" ? "$8.25" : period === "30d" ? "$34.50" : "$87.00"}</output>
      <p>Supervisor · Spec #13 · $3 / {action === t("extend") ? "$5" : "$3"}</p>
      {action ? <output>{action} {action !== t("discard") && "· " + t("running")}</output> : (
        <>
          <p>{t("stopped")}</p>
          <Options choices={[t("live"), t("extend"), t("discard")]} onPick={setAction} />
        </>
      )}
    </Tour>
  );
}
