import { test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep1-text";

/** A project is the repositories a piece of work needs: the agent finds them, or the person adds them. */
export const film: Film = {
  id: "ep1",
  episode: 1,
  scene: "projects",
  from: "2026-12-17T09:40",
  music: { src: "/scores/score-1.m4a", seconds: 121.68 },
  beats: [
    { say: "idea", acts: [{ do: "point", at: { css: "article" } }] },
    { say: "plan", acts: [{ do: "look", at: test("workspace-plan-repository"), zoom: 1.25 }, { do: "mark", at: { text: "shop-web", in: { css: "[data-testid=workspace-plan-card]" } } }] },
    { say: "fresh", acts: [{ do: "mark", at: { text: "delivery-map", in: { css: "[data-testid=workspace-plan-card]" } } }] },
    { say: "approve", acts: [{ do: "press", at: test("workspace-plan-approve") }, { do: "look", at: "all" }, { do: "pass", app: 5, seconds: 4 }] },
    { say: "ready", time: "09:42", acts: [{ do: "look", at: "all" }, { do: "pass", app: 12, seconds: 3 }] },
    { say: "intent", acts: [{ do: "look", at: { key: "specPanel:repositories.label" }, zoom: 1.35 }, { do: "mark", at: { key: "specPanel:repositories.label" }, shape: "line" }] },
    { say: "folder", time: "09:50", acts: [{ do: "look", at: "all" }, { do: "press", at: { key: "nav:projects.addProject" } }, { do: "wait", seconds: 0.8 }, { do: "press", at: test("chooser-existing") }, { do: "wait", seconds: 0.6 }] },
    { say: "settings", acts: [{ do: "write", at: { key: "setup:addProject.pathPlaceholder" }, text: "path", seconds: 2 }, { do: "press", at: test("add-project-submit") }, { do: "pass", app: 3, seconds: 1.5 }] },
  ],
};
