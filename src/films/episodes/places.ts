/* Places of the two apps that several films go to. */
import type { Act, Target } from "@/films/script";

export const test = (id: string): Target => ({ css: `[data-testid=${id}]` });
const box = test("agent-composer-box");

/** In a mission: where one writes, and the button that sends it. */
export const composer: Target = { css: "[data-testid=agent-composer-box] [contenteditable]" };
export const send: Target = { key: "agent:send", in: box };
/** A Spec on the board: what its card says, where one presses it, and how it stands. */
export const title = (id: number): Target => ({ css: `[data-ticket-id="${id}"] h3` });
export const card = (id: number): Target => test(`spec-state-badge-${id}`);
/** On the board, the closed ones. Where the filter's names do not fit in a row they are in a menu: the first press opens it there, and shows every Spec here. */
export const closed: Act[] = [
  { do: "press", at: { css: "[data-testid=specs-status-chip-all], [data-testid=specs-status-more]" } },
  { do: "press", at: { css: "[data-testid=specs-status-option-done], [data-testid=specs-status-chip-done]" } },
];
export const rail = (id: number): Target => ({ css: `[data-testid=spec-rail-row][data-spec-id="${id}"]` });
export const board: Target = { key: "agent:modeSwitch.board", in: test("ui-mode-switch") };
export const missions: Target = { key: "agent:modeSwitch.mission", in: test("ui-mode-switch") };
export const closeSpec: Target = test("ticket-modal-close");
/** The yes of the question before a merge. */
export const confirmMerge: Target = { key: "specPanel:merge.action", in: test("spec-merge-confirm") };
/** The panel of a Spec beside its mission, folded or not. */
export const panel: Target = test("spec-panel");
/** Opens that panel over the conversation where the app has left it folded. Where it is open already, the press falls on its title and does nothing. */
export const unfold = { do: "press", at: { css: "[data-testid=mission-run-strip-panel] [data-testid=spec-panel-title], [data-testid=mission-run-strip-toggle][aria-expanded=false]" } } satisfies Act;
