import { useState } from "react";
import { Options, Tour } from "./Tour";
import { useTour } from "./useTour";

export default function ProjectsDemo() {
  const t = useTour();
  const [source, setSource] = useState("");
  const [started, setStarted] = useState(false);
  return (
    <Tour id="projects">
      <Options choices={[t("empty"), t("folder"), t("clone")]} selected={source} onPick={value => { setSource(value); setStarted(false); }} />
      {source && (
        <>
          <output>{source} · acme-storefront / {source === t("empty") ? "∅" : "main"}</output>
          {started ? <p>{t("mission")} · Intent · {t("goal")}</p> :
            <Options choices={[t("mission")]} onPick={() => setStarted(true)} />}
        </>
      )}
    </Tour>
  );
}
