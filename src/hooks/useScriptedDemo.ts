import { useCallback, useEffect, useReducer, useRef, useState, type Reducer } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Drives an interactive product demo.
 *
 * A demo is a reducer (its state machine) plus a script: actions dispatched at
 * fixed offsets (ms) after the demo starts. The script autoplays once the demo
 * scrolls into view. The first user interaction cancels the script ("manual"
 * mode) so visitors can play freely; `restart()` resets the state and replays
 * the script. With reduced motion the script never autoplays: the demo starts
 * in manual mode and every step is reachable by clicking.
 */
export interface DemoStep<A> {
  /** Milliseconds after the script starts. */
  at: number;
  action: A;
}

export type DemoMode = "idle" | "auto" | "manual";

interface ResetAction {
  type: "__reset";
}

export interface ScriptedDemo<S, A> {
  ref: React.RefObject<HTMLDivElement>;
  state: S;
  /** Dispatch from user input: stops the autoplay script first. */
  act: (action: A) => void;
  /** Dispatch from timers inside the demo (keeps autoplay running). */
  dispatch: (action: A) => void;
  restart: () => void;
  mode: DemoMode;
  reducedMotion: boolean;
}

export function useScriptedDemo<S, A>(
  reducer: Reducer<S, A>,
  initial: S,
  script: DemoStep<A>[],
  options: { threshold?: number } = {},
): ScriptedDemo<S, A> {
  const reducedMotion = useReducedMotion();
  const wrapped = useCallback(
    (state: S, action: A | ResetAction): S =>
      (action as ResetAction).type === "__reset" ? initial : reducer(state, action as A),
    [reducer, initial],
  );
  const [state, rawDispatch] = useReducer(wrapped, initial);
  const [mode, setMode] = useState<DemoMode>("idle");
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const started = useRef(false);

  const clear = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    clear();
    started.current = true;
    setMode("auto");
    for (const step of script) {
      timers.current.push(window.setTimeout(() => rawDispatch(step.action), step.at));
    }
  }, [clear, script]);

  // Autoplay once when the demo first becomes visible.
  useEffect(() => {
    const node = ref.current;
    if (!node || reducedMotion) {
      if (reducedMotion) setMode("manual");
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !started.current) play();
      },
      { threshold: options.threshold ?? 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [play, reducedMotion, options.threshold]);

  useEffect(() => clear, [clear]);

  const act = useCallback(
    (action: A) => {
      clear();
      started.current = true;
      setMode("manual");
      rawDispatch(action);
    },
    [clear],
  );

  const restart = useCallback(() => {
    clear();
    rawDispatch({ type: "__reset" });
    if (reducedMotion) {
      setMode("manual");
      return;
    }
    play();
  }, [clear, play, reducedMotion]);

  return {
    ref,
    state,
    act,
    dispatch: rawDispatch as (action: A) => void,
    restart,
    mode,
    reducedMotion,
  };
}

/** Repeats `tick` every `ms` while `active` is true (progress bars, live logs). */
export function useInterval(tick: () => void, ms: number, active: boolean) {
  const saved = useRef(tick);
  saved.current = tick;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => saved.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, active]);
}
