import { observe, sample, tour } from "./observation-model";
import { createContext, useContext, useEffect, useMemo, type RefObject } from "react";
import { useInterval, useScriptedDemo, type DemoMode } from "@/hooks/useScriptedDemo";
import { COMPANION_DEMO_COPY, type CompanionAppCopy } from "@/lib/companion-demo-copy";
import { useI18n } from "@/lib/i18n";
import { current, INITIAL_STATE, makeReducer, SCRIPT, type DemoAction, type DemoState } from "./model";

/** The replica's single source of truth: the phone renders it, the Desktop mirror derives from it. */
export interface CompanionDemoController {
  /** Goes on the phone: the tour starts when it scrolls into view. */
  ref: RefObject<HTMLDivElement>;
  s: DemoState;
  t: CompanionAppCopy;
  /** From the visitor: takes control of the tour. */
  act: (action: DemoAction) => void;
  restart: () => void;
  mode: DemoMode;
}

/** State machine, tour script and the agent's timing (thinking, streaming, toasts, looping). */
export const ConnectedSimulation = createContext(false);

export function useCompanionDemo(): CompanionDemoController {
  const connected = useContext(ConnectedSimulation);
  const { languageId } = useI18n();
  const t: CompanionAppCopy = (COMPANION_DEMO_COPY[languageId] ?? COMPANION_DEMO_COPY.en).app;
  const reducer = useMemo(() => makeReducer((key) => Array.from(t[key]).length), [t]);
  const { ref, state: s, act, dispatch, restart, mode } = useScriptedDemo<DemoState, DemoAction>(
    connected ? reducer : observe,
    connected ? INITIAL_STATE : sample,
    connected ? SCRIPT : tour,
  );
  const started = connected && mode !== "idle";
  const here = current(s);
  const m = s.mission;

  // ── Agent timing: thinks while you watch, then streams its reply ──
  const lastIsUser = m.turns.length > 0 && m.turns[m.turns.length - 1].role === "user";
  const onMission = here === "mission";
  useEffect(() => {
    if (!started || !onMission || !m.working || m.stream) return;
    const delay = m.steered ? 1100 : lastIsUser ? 1600 : 6500;
    const id = window.setTimeout(() => dispatch({ type: "startStream" }), delay);
    return () => window.clearTimeout(id);
  }, [started, onMission, m.working, m.stream, m.steered, lastIsUser, m.turns.length, dispatch]);
  useInterval(() => dispatch({ type: "streamTick" }), 55, started && m.stream !== null);

  const toastId = s.toast?.id;
  useEffect(() => {
    if (toastId === undefined) return;
    const id = window.setTimeout(() => dispatch({ type: "clearToast", id: toastId }), 2600);
    return () => window.clearTimeout(id);
  }, [toastId, dispatch]);

  // The tour loops while it is autoplaying.
  useEffect(() => {
    if (!s.ended || mode !== "auto") return;
    const id = window.setTimeout(restart, 2000);
    return () => window.clearTimeout(id);
  }, [s.ended, mode, restart]);

  return { ref, s, t, act, restart, mode };
}
