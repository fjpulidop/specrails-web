import { confirmMerge, test } from "@/films/episodes/places";
import type { Film, Target } from "@/films/script";

export { texts } from "@/films/episodes/ep9-text";

/** The card of Jira among the plugins. */
const jira: Target = { css: "article", nth: 2 };
const wizard = test("jira-wizard");
const next: Target = { key: "jira:wizard.next", in: wizard };
const group = (name: "global" | "project", nth: number): Target => ({ key: `integrations:plugins.groups.${name}.title`, nth });
const issue: Target = { css: '[data-ticket-id="61"] h3' };
/** The side of a Spec's window where its text is: as tall as what is seen of it, however long it is. */
const body: Target = { css: "[data-testid=ticket-modal-header] + * > * > :first-child" };
/** What the Spec's window says of its issue in Jira: first its status, then its priority. */
const inJira = (nth: number): Target => ({ css: "[data-testid=ticket-detail-modal] [role=combobox]", nth });
const status = inJira(0);

/** What connects to Specrails: the plugins, and a Jira project whose issues become Specs. */
export const film: Film = {
  id: "ep9",
  episode: 9,
  scene: "plugins",
  from: "2026-12-17T09:10",
  music: { src: "/scores/score-9.m4a", seconds: 160.87 },
  beats: [
    { say: "plugins", acts: [{ do: "look", at: { key: "integrations:plugins.page.title", in: { css: "nav" } }, zoom: 1.4 }, { do: "wait", seconds: 0.6 }, { do: "press", at: { key: "integrations:plugins.page.title", in: { css: "nav" } } }, { do: "wait", seconds: 0.8 }] },
    { say: "two", acts: [{ do: "look", at: jira, zoom: 1.3 }, { do: "wait", seconds: 1 }, { do: "mark", at: group("global", 1), shape: "line" }, { do: "wait", seconds: 1.4 }, { do: "mark", at: group("project", -1), shape: "line" }] },
    { say: "jira", acts: [{ do: "press", at: { key: "integrations:plugins.actions.install", in: jira } }, { do: "look", at: "all" }, { do: "wait", seconds: 0.6 }, { do: "press", at: { text: "my-saas-app", in: { css: "[role=dialog]" } } }, { do: "wait", seconds: 0.4 }, { do: "look", at: wizard, zoom: 1.4 }] },
    { say: "account", acts: [{ do: "write", at: { key: "jira:creds.baseUrlPlaceholder", in: wizard }, text: "site", seconds: 1.4 }, { do: "write", at: { key: "jira:creds.emailPlaceholder", in: wizard }, text: "email", seconds: 1.2 }, { do: "write", at: { css: "[data-testid=jira-wizard] input[type=password]" }, text: "token", seconds: 0.8 }, { do: "press", at: { key: "jira:creds.test", in: wizard } }, { do: "pass", app: 2, seconds: 1 }, { do: "mark", at: { key: "jira:creds.tokenHelp", in: wizard }, shape: "line" }] },
    { say: "project", acts: [{ do: "press", at: next }, { do: "wait", seconds: 0.2 }, { do: "look", at: wizard, zoom: 1.4 }, { do: "press", at: { css: "[data-testid=jira-project-list] button" } }, { do: "wait", seconds: 0.3 }] },
    { say: "states", acts: [{ do: "press", at: next }, { do: "wait", seconds: 0.4 }, { do: "look", at: test("jira-wizard-statusmap-in_progress"), zoom: 1.4 }, { do: "wait", seconds: 2.6 }, { do: "press", at: next }, { do: "wait", seconds: 0.3 }, { do: "look", at: wizard, zoom: 1.4 }] },
    { say: "cards", time: "09:14", acts: [{ do: "press", at: { key: "jira:wizard.connect", in: wizard } }, { do: "pass", app: 6, seconds: 1.4 }, { do: "key", name: "Escape" }, { do: "look", at: "all" }, { do: "press", at: { text: "my-saas-app", in: { css: "[data-tour=sidebar-projects]" } } }, { do: "wait", seconds: 0.4 }, { do: "look", at: issue, zoom: 1.25 }, { do: "wait", seconds: 0.8 }, { do: "mark", at: test("jira-badge-61") }] },
    { say: "open", acts: [{ do: "press", at: issue }, { do: "wait", seconds: 0.4 }, { do: "look", at: body, zoom: 1.4 }, { do: "wait", seconds: 1.4 }, { do: "mark", at: { key: "specPanel:fields.outcome", in: test("spec-intent-editor") } }] },
    { say: "bar", acts: [{ do: "write", at: test("spec-intent-outcome"), text: "outcome", seconds: 2.4 }, { do: "press", at: test("spec-intent-add-criterion") }, { do: "wait", seconds: 0.4 }, { do: "write", at: test("spec-intent-add-criterion"), text: "criterion", seconds: 3 }, { do: "key", name: "Enter" }, { do: "scroll", at: test("spec-intent-save") }] },
    { say: "launch", time: "09:20", acts: [{ do: "press", at: test("spec-intent-save") }, { do: "pass", app: 5, seconds: 1.5 }, { do: "press", at: test("spec-build-alone") }, { do: "wait", seconds: 0.8 }, { do: "press", at: test("spec-launch-confirm") }, { do: "look", at: test("spec-text"), zoom: 1.42 }, { do: "wait", seconds: 0.1 }] },
    { say: "follows", acts: [{ do: "look", at: inJira(1), zoom: 1.35 }, { do: "wait", seconds: 0.6 }, { do: "mark", at: status }] },
    { say: "review", time: "10:05", acts: [{ do: "pass", app: 24, seconds: 1.8 }, { do: "mark", at: status }, { do: "wait", seconds: 0.4 }, { do: "mark", at: test("spec-panel-pr"), shape: "line" }] },
    { say: "merge", acts: [{ do: "press", at: { css: "[data-testid=spec-merge-action][data-action=merge]" } }, { do: "wait", seconds: 0.8 }, { do: "press", at: confirmMerge }] },
    { say: "done", acts: [{ do: "pass", app: 3, seconds: 1.2 }, { do: "mark", at: status }] },
  ],
};
