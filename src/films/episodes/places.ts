/* Places of the two apps that several films go to. */
import type { Target } from "@/films/script";

export const test = (id: string): Target => ({ css: `[data-testid=${id}]` });
const box = test("agent-composer-box");

/** In a mission: where one writes, and the button that sends it. */
export const composer: Target = { css: "[data-testid=agent-composer-box] [contenteditable]" };
export const send: Target = { key: "agent:send", in: box };
/** A Spec on the board. */
export const card = (id: number): Target => test(`spec-state-badge-${id}`);
export const rail = (id: number): Target => ({ css: `[data-testid=spec-rail-row][data-spec-id="${id}"]` });
export const board: Target = { key: "agent:modeSwitch.board", in: test("ui-mode-switch") };
export const missions: Target = { key: "agent:modeSwitch.mission", in: test("ui-mode-switch") };
export const closeSpec: Target = test("ticket-modal-close");
/** The yes of the question before a merge. */
export const confirmMerge: Target = { key: "specPanel:merge.action", in: test("spec-merge-confirm") };
/** The panel of a Spec beside its mission, folded or not. */
export const panel: Target = test("spec-panel");
