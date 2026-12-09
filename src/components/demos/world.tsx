import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/*
 * One world behind every replica on the landing stage. The scenes are separate
 * state machines that remount when the visitor changes scene; what the visitor
 * did carries over through this small store: the mission handed off in Intent
 * is on its rail in Board & Rails, shows up in the agent's terminal, in the
 * provider rails and in the analytics; a project added in Projects is in every
 * window's sidebar.
 *
 * Scenes read the world when they mount (to build their initial state) and
 * report the few facts that matter as they happen. Without a provider (a scene
 * rendered on its own, as in tests) the world is the untouched sample data and
 * reports go nowhere.
 */

/** The sample project every window has open. */
export const WORLD_PROJECT = "my-saas-app";

export type SpecPriority = "low" | "medium" | "high";

export interface WorldSpec {
  id: number;
  title: string;
  priority: SpecPriority;
  /** The pull request a delivery of this spec opens. */
  pr: number;
  /** The branch its run works on. */
  branch: string;
}

/** The backlog of the sample project: the same specs, ids and PR numbers in every scene. */
export const WORLD_SPECS: readonly WorldSpec[] = [
  { id: 142, title: "Google sign-in + system theme", priority: "high", pr: 214, branch: "feat/142-google-sign-in" },
  { id: 143, title: "Stream job events over WebSocket", priority: "high", pr: 215, branch: "feat/143-stream-job-events" },
  { id: 144, title: "Cost breakdown by command", priority: "medium", pr: 216, branch: "feat/144-cost-breakdown" },
  { id: 145, title: "Drag-and-drop ticket order", priority: "medium", pr: 217, branch: "feat/145-ticket-order" },
  { id: 146, title: "Export job reports", priority: "low", pr: 218, branch: "feat/146-export-reports" },
  { id: 147, title: "CI pipeline with GitHub Actions", priority: "high", pr: 219, branch: "ci/147-github-actions" },
];

export const worldSpec = (id: number): WorldSpec | undefined => WORLD_SPECS.find((spec) => spec.id === id);

/**
 * Where a spec's run stands, in the app's own order:
 * running → review (ready for review) → draft (draft PR) → ready (PR published) → merged.
 * `held` is a run paused at a provider's usage limit; `stopped` one the person stopped.
 */
export type WorldRunState = "running" | "held" | "stopped" | "review" | "draft" | "ready" | "merged";

export interface WorldRun {
  state: WorldRunState;
  /** Rail number (1-based) the run is on. */
  rail: number;
  /** Provider label running it, as the app shows it ("Claude", "Codex", "local"). */
  provider?: string;
}

export interface DemoWorld {
  /** Runs by spec id. A spec with no entry is still in the backlog. */
  runs: Readonly<Record<number, WorldRun>>;
  /** Projects the visitor added, after the sample one. */
  projects: readonly string[];
}

export const EMPTY_WORLD: DemoWorld = { runs: {}, projects: [] };

export interface DemoWorldApi {
  world: DemoWorld;
  /** Reports a run's new state (or `null`: the spec went back to the backlog). */
  reportRun: (specId: number, run: WorldRun | null) => void;
  /** Reports a project the visitor added. */
  reportProject: (name: string) => void;
}

const NOOP: DemoWorldApi = { world: EMPTY_WORLD, reportRun: () => undefined, reportProject: () => undefined };

const WorldContext = createContext<DemoWorldApi>(NOOP);

export function DemoWorldProvider({ children }: { children: ReactNode }) {
  const [world, setWorld] = useState<DemoWorld>(EMPTY_WORLD);

  const reportRun = useCallback((specId: number, run: WorldRun | null) => {
    setWorld((current) => {
      const before = current.runs[specId];
      if (run === null) {
        if (!before) return current;
        const { [specId]: _gone, ...rest } = current.runs;
        return { ...current, runs: rest };
      }
      if (before && before.state === run.state && before.rail === run.rail && before.provider === run.provider) return current;
      return { ...current, runs: { ...current.runs, [specId]: run } };
    });
  }, []);

  const reportProject = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean || clean === WORLD_PROJECT) return;
    setWorld((current) => (current.projects.includes(clean) ? current : { ...current, projects: [...current.projects, clean] }));
  }, []);

  const api = useMemo(() => ({ world, reportRun, reportProject }), [world, reportRun, reportProject]);
  return <WorldContext.Provider value={api}>{children}</WorldContext.Provider>;
}

export function useDemoWorld(): DemoWorldApi {
  return useContext(WorldContext);
}
