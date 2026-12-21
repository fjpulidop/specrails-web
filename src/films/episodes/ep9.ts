import { card, confirmMerge, test } from "@/films/episodes/places";
import type { Film } from "@/films/script";

export { texts } from "@/films/episodes/ep9-text";

/** What connects to Specrails: the plugins, and a Jira project whose issues become Specs. */
export const film: Film = {
  id: "ep9",
  episode: 9,
  scene: "plugins",
  from: "2026-12-17T09:10",
  music: { src: "/videos/score-9.m4a", seconds: 160.87 },
  beats: [
    { say: "plugins", acts: [{ do: "press", at: { key: "integrations:plugins.page.title", in: { css: "nav" } } }, { do: "wait", seconds: 1 }] },
    { say: "two", acts: [{ do: "mark", at: { key: "integrations:plugins.groups.global.title", nth: 1 }, shape: "line" }, { do: "wait", seconds: 0.5 }, { do: "mark", at: { key: "integrations:plugins.groups.project.title", nth: -1 }, shape: "line" }] },
    { say: "jira", acts: [{ do: "press", at: { key: "integrations:plugins.actions.install", nth: 2 } }, { do: "wait", seconds: 0.8 }, { do: "press", at: { text: "my-saas-app", in: { css: "[role=dialog]" } } }, { do: "wait", seconds: 0.8 }] },
    { say: "account", acts: [{ do: "write", at: { key: "jira:creds.baseUrlPlaceholder", in: test("jira-wizard") }, text: "site", seconds: 1.4 }, { do: "write", at: { key: "jira:creds.emailPlaceholder", in: test("jira-wizard") }, text: "email", seconds: 1.2 }, { do: "write", at: { css: "[data-testid=jira-wizard] input[type=password]" }, text: "token", seconds: 0.8 }, { do: "press", at: { key: "jira:creds.test", in: test("jira-wizard") } }, { do: "pass", app: 2, seconds: 1 }] },
    { say: "project", acts: [{ do: "press", at: { key: "jira:wizard.next", in: test("jira-wizard") } }, { do: "wait", seconds: 0.8 }, { do: "press", at: { css: "[data-testid=jira-project-list] button" } }, { do: "press", at: { key: "jira:wizard.next", in: test("jira-wizard") } }, { do: "wait", seconds: 0.8 }] },
    { say: "states", acts: [{ do: "wait", seconds: 1 }, { do: "press", at: { key: "jira:wizard.next", in: test("jira-wizard") } }, { do: "wait", seconds: 0.6 }, { do: "press", at: { key: "jira:wizard.connect", in: test("jira-wizard") } }, { do: "pass", app: 2, seconds: 1.4 }] },
    { say: "cards", time: "09:14", acts: [{ do: "key", name: "Escape" }, { do: "wait", seconds: 0.4 }, { do: "press", at: { text: "my-saas-app", in: { css: "[data-tour=sidebar-projects]" } } }, { do: "pass", app: 2, seconds: 1.4 }, { do: "mark", at: test("jira-badge-61") }] },
    { say: "open", acts: [{ do: "press", at: card(61) }, { do: "wait", seconds: 1 }] },
    { say: "bar", acts: [{ do: "write", at: test("spec-intent-outcome"), text: "outcome", seconds: 2.4 }, { do: "press", at: { key: "specPanel:fields.criteria" } }, { do: "wait", seconds: 0.6 }, { do: "write", at: test("spec-intent-add-criterion"), text: "criterion", seconds: 3 }, { do: "key", name: "Enter" }, { do: "wait", seconds: 0.6 }] },
    { say: "launch", time: "09:20", acts: [{ do: "press", at: test("spec-intent-save") }, { do: "pass", app: 5, seconds: 1.5 }, { do: "press", at: test("spec-build-alone") }, { do: "wait", seconds: 0.8 }, { do: "press", at: test("spec-launch-confirm") }, { do: "wait", seconds: 0.6 }] },
    { say: "follows", acts: [{ do: "mark", at: { css: "[data-testid=ticket-detail-modal] [role=combobox]" } }] },
    { say: "review", time: "10:05", acts: [{ do: "pass", app: 24, seconds: 3 }, { do: "mark", at: { css: "[data-testid=ticket-detail-modal] [role=combobox]" } }] },
    { say: "merge", acts: [{ do: "press", at: { css: "[data-testid=spec-merge-action][data-action=merge]" } }, { do: "wait", seconds: 0.8 }, { do: "press", at: confirmMerge }, { do: "pass", app: 3, seconds: 1.5 }] },
    { say: "done", acts: [{ do: "wait", seconds: 1 }] },
  ],
};
