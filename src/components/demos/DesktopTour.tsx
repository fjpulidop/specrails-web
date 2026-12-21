import { CornerDownLeft } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useEffect, useState } from "react";
import { useScriptedDemo } from "@/hooks/useScriptedDemo";
import { DEMO_COPY, type DemoId } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AppWindow } from "./AppFrame";

// CSS pixels in the 1280 × 800 client. Keep targets inside the scaled image.
type Target = [string, Frame, number, number, number, number];
type Frame =
  | "m"
  | "problem"
  | "commands"
  | "ref"
  | "model"
  | "d"
  | "filters"
  | "backend"
  | "chain"
  | "actions"
  | "rename"
  | "providers"
  | "cli"
  | "local"
  | "mcp"
  | "settings"
  | "mobile"
  | "an"
  | "7"
  | "90"
  | "add"
  | "existing"
  | "new";
const settings: Target[] = [
  ["Appearance", "settings", 149, 185, 151, 28],
  ["AI providers", "providers", 149, 369, 151, 28],
  ["MCP", "mcp", 149, 429, 151, 28],
  ["Mobile", "mobile", 149, 459, 151, 28],
  ["Close", "d", 1109, 85, 28, 28],
];
const tools: Target[] = [
  ["Settings", "settings", 1139, 6, 28, 24],
  ["All-projects analytics", "an", 1025, 6, 28, 24],
];
const mission: Target[] = [
  ...tools,
  ["Board", "d", 151, 85, 140, 28],
  ["Add project", "add", 6, 346, 287, 32],
  ["Model and effort", "model", 1082, 436, 133, 32],
  ["Reference a spec", "ref", 572, 521, 139, 32],
  ["Run an action", "commands", 719, 521, 118, 32],
  ["Start from a problem", "problem", 844, 521, 164, 32],
];
const periods: Target[] = [
  ["7d", "7", 806, 85, 38, 28],
  ["30d", "an", 848, 85, 47, 28],
  ["90d", "90", 898, 85, 47, 28],
  ["Close", "d", 1109, 85, 28, 28],
];
const dismiss: Target = ["Dismiss", "m", 300, 90, 970, 130];
export const controls: Record<Frame, Target[]> = {
  m: mission,
  problem: mission,
  commands: [dismiss],
  ref: [["my-saas-app", "m", 318, 309, 944, 54], dismiss],
  model: [dismiss],
  d: [
    ...tools,
    ["Mission", "m", 9, 47, 140, 28],
    ["Add project", "add", 6, 236, 287, 32],
    ["Filters", "filters", 523, 44, 78, 32],
    ["More actions for this chain", "chain", 1147, 152, 24, 24],
    ["Actions for #10", "actions", 1248, 305, 24, 24],
  ],
  filters: [
    ["backend", "backend", 288, 181, 306, 32],
    ["Done", "d", 539, 559, 52, 32],
  ],
  backend: [
    ["Clear all", "d", 907, 130, 63, 24],
    ["Remove filter", "d", 415, 132, 20, 20],
  ],
  chain: [
    ["Rename", "rename", 1016, 185, 150, 28],
    ["Dismiss", "d", 0, 0, 990, 800],
  ],
  actions: [["Dismiss", "d", 0, 0, 990, 800]],
  rename: [["Cancel", "d", 701, 444, 64, 32]],
  settings,
  mcp: settings,
  mobile: settings,
  providers: [
    ...settings,
    ["Add CLI provider", "cli", 1006, 289, 131, 28],
    ["Show settings", "local", 1098, 461, 28, 28],
  ],
  cli: [["Dismiss", "providers", 320, 150, 650, 600]],
  local: [...settings, ["Hide settings", "providers", 1098, 461, 28, 28]],
  an: periods,
  "7": periods,
  "90": periods,
  add: [
    ["Close", "d", 853, 233, 28, 28],
    ["Talk it through in a mission", "m", 405, 339, 470, 90],
    ["Existing project", "existing", 405, 441, 229, 122],
    ["New project", "new", 646, 441, 229, 122],
  ],
  existing: [
    ["Cancel", "d", 792, 613, 64, 32],
    ["Close", "d", 933, 155, 28, 28],
  ],
  new: [
    ["Back", "add", 708, 579, 52, 32],
    ["Close", "d", 853, 189, 28, 28],
  ],
};

export const paths: Record<DemoId, Frame[]> = {
  intent: ["m", "problem", "model", "m", "ref", "m"],
  rails: ["d", "filters", "backend", "d"],
  loops: ["d", "chain", "rename", "d", "actions", "d"],
  providers: ["providers", "local", "providers", "cli", "providers"],
  observability: ["an", "7", "90", "an"],
  mcp: ["settings", "mcp", "mobile", "mcp"],
  projects: ["add", "new", "add", "existing", "d"],
};

const heights: Record<DemoId, string> = {
  intent: "h-[540px] md:h-[520px] lg:h-[clamp(520px,calc(100svh-24rem),680px)]",
  rails: "h-[620px]",
  loops: "h-[628px]",
  providers: "h-[524px]",
  observability: "h-[620px]",
  mcp: "h-[360px] sm:h-[380px] lg:h-[440px] short:h-[calc(var(--stage-h)-3.5rem)]",
  projects: "h-[540px] md:h-[560px]",
};
type Step =
  { type: "visit"; frame: Frame; label?: string } | { type: "point"; label: string } | { type: "edit"; draft: string };
type State = { frame: Frame; pointer?: string; draft: string };
function reduce(s: State, action: Step): State {
  if (action.type === "point") return { ...s, pointer: action.label };
  if (action.type === "edit") return { frame: action.draft.endsWith("@") ? "ref" : "m", draft: action.draft };
  let draft = s.draft;
  if (action.label === "Start from a problem") draft = "I want to solve this problem: ";
  if (action.label === "Reference a spec" && !draft.endsWith("@")) draft += "@";
  if (action.label === "my-saas-app") draft = draft.replace(/@$/, "@my-saas-app ");
  return { frame: action.frame, draft };
}

export function desktopScene(id: DemoId) {
  const path = paths[id];
  const initial = { frame: path[0], draft: "" };
  const script = path.slice(1).flatMap((frame, i) => {
    const label = controls[path[i]].find((target) => target[1] === frame)![0];
    const at = (i + 1) * 3200;
    return [
      { at: at - 550, action: { type: "point" as const, label } },
      { at, action: { type: "visit" as const, frame, label } },
    ];
  });
  return function DesktopTour() {
    const dir = useTheme() === "light" ? "/demos/light" : "/demos";
    const split = id === "mcp";
    const { languageId } = useI18n();
    const copy = DEMO_COPY[languageId].tabs[id];
    const {
      ref,
      state: { frame, pointer, draft },
      act,
    } = useScriptedDemo<State, Step>(reduce, initial, script);
    const [beam, setBeam] = useState(0);
    useEffect(() => {
      if (split && pointer) setBeam((n) => n + 1);
    }, [pointer, split]);
    // Match McpDemo: the line stays lit for 150 ms after the packet arrives.
    useEffect(() => {
      if (!beam) return;
      const timer = window.setTimeout(() => setBeam(0), 950);
      return () => window.clearTimeout(timer);
    }, [beam]);
    const visit = (next: Frame, label?: string) => act({ type: "visit", frame: next, label });
    const dismissTo = controls[frame].find(([label]) => ["Dismiss", "Close", "Cancel", "Back"].includes(label))?.[1];
    return (
      <div
        ref={ref}
        className={
          split
            ? "relative flex flex-col gap-3 md:grid md:grid-cols-[minmax(0,1fr)_300px] md:gap-x-12 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-x-16"
            : undefined
        }
        onKeyDown={(event) => {
          if (event.key === "Escape" && dismissTo) visit(dismissTo);
        }}
      >
        <AppWindow bare className={split ? "order-1 md:col-start-1 md:row-start-1" : undefined}>
          <div
            className={cn(
              "relative grid place-items-center [container-type:size]",
              heights[id],
              id !== "mcp" && "short:h-[var(--stage-h)]",
            )}
          >
            <div className="relative aspect-[8/5] w-[min(100%,160cqh)]" data-desktop-screen={frame}>
              <img
                key={frame}
                alt={copy.title}
                className="block h-full w-full motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
                src={`${dir}/${frame}.webp`}
                draggable={false}
              />
              {controls[frame].map(([label, next, x, y, w, h]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  title={label}
                  onClick={() => visit(next, label)}
                  style={{ left: x / 12.8 + "%", top: y / 8 + "%", width: w / 12.8 + "%", height: h / 8 + "%" }}
                  className={cn(
                    "absolute rounded-md focus-visible:ring-2 focus-visible:ring-app-primary",
                    w < 500 && "hover:bg-white/10",
                  )}
                >
                  {pointer === label && (
                    <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25 ring-2 ring-white/60 motion-safe:animate-pulse" />
                  )}
                </button>
              ))}
              {(frame === "m" || frame === "problem" || frame === "ref") && (
                <textarea
                  aria-label="Message to the agent"
                  className="absolute left-[25.4%] top-[47.3%] h-[6.6%] w-[72%] resize-none rounded-md bg-transparent p-[0.5%] text-[1.65cqh] text-app-fg focus:bg-app-card"
                  onFocus={() => visit(frame)}
                  onChange={(event) => act({ type: "edit", draft: event.target.value })}
                  onKeyDown={(event) => {
                    if (frame === "ref" && event.key === "Enter") {
                      event.preventDefault();
                      visit("m", "my-saas-app");
                    }
                  }}
                  style={draft ? { background: "hsl(var(--app-card))" } : undefined}
                  value={draft}
                />
              )}
            </div>
          </div>
        </AppWindow>
        {split && (
          <>
            <AppWindow
              bare
              title="Specrails · Board"
              className="order-3 w-full max-w-[310px] self-center md:order-none md:col-start-2 md:row-start-1 md:max-w-none"
            >
              <div className={cn("overflow-hidden", heights.mcp)}>
                <img
                  className="h-full w-full object-cover object-right-top"
                  src={`${dir}/d.webp`}
                  alt="Board · my-saas-app"
                />
              </div>
            </AppWindow>
            <div
              aria-hidden="true"
              data-beam=""
              style={{ opacity: beam ? 1 : 0 }}
              className="pointer-events-none absolute right-[300px] top-[204px] hidden h-2 w-12 transition-opacity duration-300 [container-type:inline-size] md:block lg:right-[310px] lg:top-[234px] lg:w-16"
            >
              <div className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-app-fg/20" />
              {beam > 0 && (
                <span
                  key={beam}
                  className="absolute left-0 top-1/2 -mt-0.5 h-1 w-4 rounded-full bg-app-fg/80 motion-safe:animate-[rail-travel_0.8s_cubic-bezier(0.22,0.9,0.25,1)_both]"
                />
              )}
            </div>
            <div
              role="group"
              aria-label={copy.title}
              className="order-2 flex flex-wrap gap-2 md:order-none md:col-span-2 md:mt-3"
            >
              {settings.slice(0, 4).map(([label, next]) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => visit(next)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-app-line/15 bg-app-card px-3 py-1.5 text-left text-[12.5px] text-app-fg transition-colors hover:border-app-primary/50 hover:bg-app-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/70"
                >
                  <CornerDownLeft className="h-3 w-3 shrink-0 text-app-primary" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };
}
