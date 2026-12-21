import type { DemoStep } from "@/hooks/useScriptedDemo";
import { INITIAL_STATE, MOMENTS, type DemoAction, type DemoState } from "./model";
import { targets, type Screen } from "./frames";

export const sample: DemoState = { ...INITIAL_STATE, screen: "start" };

// Keep a positive list of local interactions. New connected actions must never
// fall through to the paired simulator (including actions sent by timers).
export function observe(s: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "back":
    case "forward": {
      const back = action.type === "back";
      const from = back ? "trail" : "ahead";
      const to = back ? "ahead" : "trail";
      const stack = s[from] ?? [];
      const screen = stack[stack.length - 1];
      if (!screen) return s;
      return {
        ...s,
        screen,
        pointer: null,
        toast: null,
        [from]: stack.slice(0, -1),
        [to]: [...(s[to] ?? []), s.screen ?? "start"],
      };
    }
    case "point":
      return { ...s, pointer: action.target };
    case "observe":
    case "jump":
      return {
        ...s,
        pointer: null,
        trail: [...(s.trail ?? []), s.screen ?? "start"],
        ahead: [],
        screen: action.type === "jump" ? action.moment : action.screen,
        toast: null,
        ended: false,
      };
    case "clearToast":
      return s.toast?.id === action.id ? { ...s, toast: null } : s;
    case "end":
      return { ...s, ended: true };
    default:
      return { ...s, pointer: null, seq: s.seq + 1, toast: { id: s.seq + 1, key: "notInReplica" } };
  }
}

const route: Screen[] = [
  "start",
  "inbox",
  "options",
  "recover",
  "board",
  "delivery",
  "board",
  "rails",
  "project",
  "mission",
  "analytics",
];
export const tour: DemoStep<DemoAction>[] = route.slice(1).flatMap((screen, i) => {
  const at = (i + 1) * 3200;
  const [target] = targets[route[i]].find(([, dest]) => dest === screen)!;
  return [
    { at: at - 500, action: { type: "point" as const, target } },
    { at, action: { type: "observe" as const, screen } },
  ];
});
tour.push({ at: route.length * 3200, action: { type: "end" } });

export function focused(screen: Screen) {
  return MOMENTS.find((moment) => moment === screen) ?? null;
}
