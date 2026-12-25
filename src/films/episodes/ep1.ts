import { panel, test } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep1-text";

/** A repository of the plan, and what the agent says of it under its name: what it is, and what it wants it for. */
const repository = (nth: number): Target => ({ css: "[data-testid=workspace-plan-repository]", nth });
const says = (nth: number, line: number): Target => ({ css: "p", nth: line, in: repository(nth) });
/** The ones of the Intent, not the one under the composer: some languages call both the same. */
const repositories: Target = { key: "specPanel:repositories.label", in: panel };

/** A project is the repositories a piece of work needs: the agent finds them, or the person adds them. */
export const film: Film = {
  id: "ep1",
  episode: 1,
  scene: "projects",
  from: "2026-12-17T08:40",
  music: { src: "/scores/score-1.m4a", seconds: 121.68 },
  beats: [
    { say: "idea", acts: [{ do: "wait", seconds: 1 }, { do: "look", at: { css: "article", nth: 1 }, zoom: 1.3 }, { do: "wait", seconds: 4 }] },
    { say: "plan", acts: [{ do: "look", at: repository(0) }, { do: "wait", seconds: 1.6 }, { do: "mark", at: says(0, 1), shape: "line" }, { do: "wait", seconds: 1 }, { do: "mark", at: says(1, 1), shape: "line" }] },
    { say: "fresh", acts: [{ do: "look", at: repository(2) }, { do: "wait", seconds: 1 }, { do: "mark", at: says(2, 0), shape: "line" }] },
    {
      say: "approve",
      acts: [{ do: "point", at: { css: "input[type=checkbox]", in: repository(2) } }, { do: "wait", seconds: 0.6 }, { do: "point", at: { css: "[data-testid=workspace-plan-destination]", in: repository(2) } }, { do: "wait", seconds: 0.8 }, { do: "press", at: test("workspace-plan-approve") }, { do: "look", at: "all" }, { do: "hold" }],
    },
    { say: "ready", time: "08:42", acts: [{ do: "pass", app: 2.8, seconds: 3.4 }, { do: "mark", at: { css: "[data-testid^=sortable-project-]", nth: -1 } }, { do: "hold" }] },
    { say: "intent", acts: [{ do: "look", at: repositories }, { do: "mark", at: repositories, shape: "line" }] },
    { say: "folder", time: "08:50", acts: [{ do: "look", at: "all" }, { do: "press", at: { key: "nav:projects.addProject" } }, { do: "wait", seconds: 0.8 }, { do: "press", at: test("chooser-existing") }, { do: "look", at: test("existing-project-dialog") }, { do: "wait", seconds: 0.6 }] },
    {
      say: "settings",
      acts: [
        { do: "write", at: { key: "setup:addProject.pathPlaceholder" }, text: "path", seconds: 2 }, { do: "press", at: test("add-project-submit") },
        // Close to the new project, until the app has said twice that it is there.
        { do: "look", at: { css: "[data-testid^=sortable-project-]", nth: -1 }, zoom: 1.5 }, { do: "pass", app: 6, seconds: 1.2 },
        { do: "press", at: test("new-mission-main") }, { do: "look", at: "all" },
      ],
      rest: 0.4,
    },
  ],
};
