import { focused } from "./observation-model";
import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { CompanionAppCopy } from "@/lib/companion-demo-copy";
import { ANSWER_SCRIPTED, current, decided, momentOf, streamStep, type DemoState, type MomentId } from "./model";

/*
 * What Specrails Desktop shows while the phone replica is played: a pure
 * derivation of the phone's state, so the two devices can never disagree.
 */

export interface MirrorState {
  /** The row the phone is looking at, or null on a screen that belongs to none. */
  focus: MomentId | null;
  delivery: "review" | "draft";
  question: "waiting" | "running";
  /** The answer picked on the phone. */
  answer: string | null;
  mission: {
    state: "working" | "ready" | "idle";
    /** Id of the last message, so a new one animates in. */
    turn: number;
    user: string;
    /** The last message was sent from the phone. */
    fromPhone: boolean;
    agent: string;
    /** The agent line is still being worked out or written. */
    live: boolean;
  };
  run: "failed" | "running";
  /** Which rows were decided from the phone. */
  decided: Record<MomentId, boolean>;
  /** The last decision that travelled from the phone. */
  sent: DemoState["sent"];
}

/** Everything the Desktop window shows, from the phone replica's state. */
export function deriveMirror(s: DemoState, t: CompanionAppCopy): MirrorState {
  const m = s.mission;
  const lastUser = [...m.turns].reverse().find((turn) => turn.role === "user");
  const lastAgent = [...m.turns].reverse().find((turn) => turn.role === "agent");
  const text = (turn: { key?: keyof CompanionAppCopy; text?: string }) => (turn.key ? t[turn.key] : (turn.text ?? ""));
  let agent = lastAgent ? text(lastAgent) : t.agentDone;
  if (m.stream) {
    const chars = Array.from(t[m.stream.key]);
    agent = chars.slice(0, m.stream.shown * streamStep(chars.length)).join("");
  } else if (m.working) {
    agent = t.thinking;
  }
  return {
    focus: s.screen ? focused(s.screen) : momentOf(current(s)),
    delivery: s.prCreated ? "draft" : "review",
    question: s.answer ? "running" : "waiting",
    answer: s.answer === ANSWER_SCRIPTED ? t.answerA : s.answer,
    mission: {
      state: m.storefrontReady ? "ready" : m.working ? "working" : "idle",
      turn: lastUser?.id ?? 0,
      user: lastUser ? text(lastUser) : t.userAsk,
      fromPhone: Boolean(lastUser),
      agent,
      live: m.working,
    },
    run: s.run === "resumed" ? "running" : "failed",
    decided: {
      delivery: decided(s, "delivery"),
      inbox: decided(s, "inbox"),
      mission: decided(s, "mission"),
      recover: decided(s, "recover"),
    },
    sent: s.sent,
  };
}

/** Plays a one-shot, compositor-only animation each time `trigger` changes to a new value. */
export function usePulse(
  ref: RefObject<HTMLElement>,
  trigger: number | null,
  keyframes: Keyframe[],
  duration: number,
) {
  const reducedMotion = useReducedMotion();
  const last = useRef(trigger);
  const frames = useRef(keyframes);
  frames.current = keyframes;
  useEffect(() => {
    const previous = last.current;
    last.current = trigger;
    if (trigger === null || trigger === previous || reducedMotion) return;
    const node = ref.current;
    if (!node || typeof node.animate !== "function") return;
    const animation = node.animate(frames.current, { duration, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    return () => animation.cancel();
  }, [ref, trigger, duration, reducedMotion]);
}
