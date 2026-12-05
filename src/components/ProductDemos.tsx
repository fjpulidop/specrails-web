import { lazy, Suspense, useRef, useState, type ComponentType, type KeyboardEvent } from "react";
import { BarChart3, Compass, Cpu, FolderPlus, LayoutGrid, Repeat, RotateCcw, Sparkles, Terminal } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DEMO_COPY, DEMO_IDS, type DemoId } from "@/lib/demo-copy";
import { cn } from "@/lib/utils";

/*
 * Interactive replicas of Specrails Desktop, replacing the screen recordings.
 * Each demo is code-split and only mounts while its tab is selected. Restart
 * remounts the demo, which replays its script as soon as it is visible.
 */
const DEMOS: Record<DemoId, React.LazyExoticComponent<ComponentType>> = {
  projects: lazy(() => import("@/components/demos/ProjectsDemo")),
  intent: lazy(() => import("@/components/demos/IntentDemo")),
  rails: lazy(() => import("@/components/demos/RailsDemo")),
  loops: lazy(() => import("@/components/demos/LoopsDemo")),
  providers: lazy(() => import("@/components/demos/ProvidersDemo")),
  observability: lazy(() => import("@/components/demos/ObservabilityDemo")),
  mcp: lazy(() => import("@/components/demos/McpDemo")),
};

const ICONS: Record<DemoId, ComponentType<{ className?: string }>> = {
  projects: FolderPlus,
  intent: Compass,
  rails: LayoutGrid,
  loops: Repeat,
  providers: Cpu,
  observability: BarChart3,
  mcp: Terminal,
};

export function ProductDemos() {
  const { languageId } = useI18n();
  const c = DEMO_COPY[languageId];
  const [active, setActive] = useState<DemoId>(DEMO_IDS[0]);
  const [run, setRun] = useState(0);
  const tabRefs = useRef<Partial<Record<DemoId, HTMLButtonElement | null>>>({});
  const Demo = DEMOS[active];
  const tab = c.tabs[active];

  const select = (id: DemoId, focus = false) => {
    setActive(id);
    if (focus) tabRefs.current[id]?.focus();
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = DEMO_IDS.indexOf(active);
    const last = DEMO_IDS.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? index === last ? 0 : index + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? index === 0 ? last : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next < 0) return;
    event.preventDefault();
    select(DEMO_IDS[next], true);
  };

  return (
    <section id="demos" aria-labelledby="demos-title" className="mx-auto max-w-6xl pb-20 pt-6 sm:pb-28">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 id="demos-title" className="section-heading mt-3">
          {c.title}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{c.intro}</p>
      </div>

      <div
        role="tablist"
        aria-label={c.eyebrow}
        className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
      >
        {DEMO_IDS.map((id) => {
          const Icon = ICONS[id];
          const selected = id === active;
          return (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[id] = node;
              }}
              role="tab"
              type="button"
              id={`demo-tab-${id}`}
              aria-selected={selected}
              aria-controls="demo-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => select(id)}
              onKeyDown={onTabKey}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-brand-cyan/50 bg-surface-2 text-foreground shadow-glow-brand"
                  : "border-border/70 text-muted-foreground hover:border-brand-cyan/30 hover:text-foreground",
              )}
            >
              <Icon className={cn("h-4 w-4", selected ? "text-brand-cyan" : "")} />
              {c.tabs[id].label}
            </button>
          );
        })}
      </div>

      <div
        id="demo-panel"
        role="tabpanel"
        aria-labelledby={`demo-tab-${active}`}
        className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-8"
      >
        <div className="lg:sticky lg:top-28">
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">{tab.title}</h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">{tab.body}</p>
          <div className="mt-5 rounded-card border border-brand-cyan/25 bg-brand-cyan/5 p-4">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-brand-cyan">
              <Sparkles className="h-3.5 w-3.5" />
              {c.tryIt}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground">{tab.hint}</p>
          </div>
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-border/70 px-4 text-sm text-muted-foreground transition-colors hover:border-brand-cyan/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-4 w-4" />
            {c.restart}
          </button>
        </div>

        <div className="min-w-0">
          <Suspense
            fallback={
              <div className="flex aspect-[16/10] items-center justify-center rounded-[14px] border border-border/60 bg-surface-1 text-sm text-muted-foreground">
                {c.loading}
              </div>
            }
          >
            <Demo key={`${active}-${run}`} />
          </Suspense>
          <p className="mt-3 text-center text-xs text-muted-foreground">{c.note}</p>
        </div>
      </div>
    </section>
  );
}

export default ProductDemos;
