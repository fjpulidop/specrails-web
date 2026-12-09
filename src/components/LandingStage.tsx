import { Component, lazy, Suspense, useEffect, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Compass,
  Cpu,
  FolderPlus,
  LayoutGrid,
  MousePointerClick,
  RotateCcw,
  Smartphone,
  Terminal,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoWorldProvider } from "@/components/demos/world";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { DEMO_COPY, STAGE_ORDER, type DemoId } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { LANDING_COPY } from "@/lib/landing-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/*
 * The landing opens on the product itself: a short headline and, right under
 * it, a full-width live replica of Specrails Desktop that the visitor can type
 * into. The scenes follow the path of a piece of work — a mission, the rails,
 * the loop behind them, providers, what it cost, driving it from an agent —
 * and end on adding your own project.
 *
 * Every scene is code-split. The first one is the hero, so its chunk is
 * requested as soon as the page script runs; the others once the page is idle. Restart remounts a scene,
 * which replays its script. `#demo-<id>` opens a scene from anywhere.
 */
const LOADERS: Record<DemoId, () => Promise<{ default: ComponentType }>> = {
  intent: () => import("@/components/demos/IntentDemo"),
  rails: () => import("@/components/demos/RailsDemo"),
  loops: () => import("@/components/demos/LoopsDemo"),
  providers: () => import("@/components/demos/ProvidersDemo"),
  observability: () => import("@/components/demos/ObservabilityDemo"),
  mcp: () => import("@/components/demos/McpDemo"),
  projects: () => import("@/components/demos/ProjectsDemo"),
};

// The hero scene starts downloading with the page, in parallel with the app shell.
void LOADERS.intent().catch(() => undefined);

const SCENES: Record<DemoId, ComponentType> = {
  intent: lazy(LOADERS.intent),
  rails: lazy(LOADERS.rails),
  loops: lazy(LOADERS.loops),
  providers: lazy(LOADERS.providers),
  observability: lazy(LOADERS.observability),
  mcp: lazy(LOADERS.mcp),
  projects: lazy(LOADERS.projects),
};

const ICONS: Record<DemoId, ComponentType<{ className?: string }>> = {
  intent: Compass,
  rails: LayoutGrid,
  loops: Workflow,
  providers: Cpu,
  observability: BarChart3,
  mcp: Terminal,
  projects: FolderPlus,
};

/**
 * A scene that fails must not take the page (and its headline) down with it:
 * the stage shows a quiet placeholder and the other scenes keep working.
 * (React only offers error boundaries as classes.)
 */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const isScene = (value: string): value is DemoId => (STAGE_ORDER as readonly string[]).includes(value);

export function LandingStage() {
  const { languageId, content } = useI18n();
  const { hash } = useLocation();
  const product = PRODUCT_COPY[languageId];
  const demos = DEMO_COPY[languageId];
  const c = LANDING_COPY[languageId];
  const [active, setActive] = useState<DemoId>(() => {
    const id = hash.startsWith("#demo-") ? hash.slice(6) : "";
    return isScene(id) ? id : STAGE_ORDER[0];
  });
  const [run, setRun] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<DemoId, HTMLButtonElement | null>>>({});
  const Scene = SCENES[active];
  const scene = demos.tabs[active];
  const index = STAGE_ORDER.indexOf(active);
  const next = STAGE_ORDER[index + 1];

  // The other scenes arrive while the visitor reads the first one.
  useEffect(() => {
    const warm = () => Object.values(LOADERS).forEach((load) => void load().catch(() => undefined));
    const idle = window.requestIdleCallback;
    if (typeof idle === "function") {
      const id = idle(warm, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warm, 2500);
    return () => window.clearTimeout(id);
  }, []);

  // `#demo-rails` (the app index, a shared link) opens that scene on the stage.
  useEffect(() => {
    const id = hash.startsWith("#demo-") ? hash.slice(6) : "";
    if (!isScene(id)) return;
    setActive(id);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    stageRef.current?.scrollIntoView?.({ behavior: reduce ? "instant" : "smooth", block: "start" });
  }, [hash]);

  // Keep the selected scene's tab in view on a phone, where the strip scrolls.
  // Only the strip moves: the page itself never scrolls because a scene changed.
  useEffect(() => {
    const tab = tabRefs.current[active];
    const strip = tab?.parentElement;
    if (!tab || !strip || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo?.({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const select = (id: DemoId, focus = false) => {
    setActive(id);
    if (focus) tabRefs.current[id]?.focus();
  };

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = STAGE_ORDER.length - 1;
    const target =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? index === last ? 0 : index + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? index === 0 ? last : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (target < 0) return;
    event.preventDefault();
    select(STAGE_ORDER[target], true);
  };

  return (
    <section id="hero" aria-labelledby="hero-title" className="mx-auto max-w-6xl pb-16 pt-[5.25rem] sm:pb-24 sm:pt-[5.75rem]">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
        <div>
          <p className="mb-4 hidden items-start gap-2.5 sm:flex [@media(max-height:820px)]:lg:hidden font-mono text-[10px] tracking-[0.16em] text-muted-foreground sm:text-[11px]">
            <span className="mt-[0.3rem] h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" aria-hidden="true" />
            <span>
              <span className="text-foreground">SPECRAILS</span>
              <span aria-hidden="true"> · </span>
              {product.eyebrow}
            </span>
          </p>
          <h1 id="hero-title" className="text-[clamp(2.1rem,3.9vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            <span className="lg:block">{product.title}</span> <span className="text-muted-foreground lg:block">{product.accent}</span>
          </h1>
        </div>
        <div className="lg:pb-1.5">
          <p className="max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">{product.intro}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button asChild size="lg" className="h-11 rounded-full bg-foreground px-6 text-background hover:bg-foreground/90">
              <Link to="/download">
                {content.nav.download}
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Link
              to="/companion"
              title={COMPANION_COPY[languageId].discover}
              className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Companion</span>
              <span className="hidden max-w-[13.5rem] text-pretty text-[13px] leading-snug sm:inline">{COMPANION_COPY[languageId].hero}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div id="product" ref={stageRef} className="mt-6 scroll-mt-20 motion-safe:animate-[stage-rise_700ms_cubic-bezier(0.22,1,0.36,1)_both] sm:mt-8">
        <h2 className="sr-only">{demos.title}</h2>
        <div id="demos" className="relative flex items-end gap-3">
          {/* The rail the scenes sit on. */}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border" aria-hidden="true" />
          <div
            role="tablist"
            aria-label={c.scenes}
            className="-mx-5 flex min-w-0 flex-1 snap-x snap-mandatory gap-1 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {STAGE_ORDER.map((id, position) => {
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
                    "group relative inline-flex min-h-11 shrink-0 snap-start items-center gap-2 px-3 pb-2.5 pt-2 text-sm transition-colors sm:px-3.5",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground" aria-hidden="true">
                    0{position + 1}
                  </span>
                  <Icon className="h-4 w-4" />
                  <span className="whitespace-nowrap font-medium">{demos.tabs[id].label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-2 bottom-0 h-0.5 origin-left rounded-full bg-foreground transition-transform duration-300 ease-out",
                      selected ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </button>
              );
            })}
          </div>
          <div className="hidden shrink-0 items-center gap-1 pb-1.5 lg:flex">
            {next && (
              <button
                type="button"
                onClick={() => select(next)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[13px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {c.next}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setRun((n) => n + 1)}
              aria-label={demos.restart}
              title={demos.restart}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div id="demo-panel" role="tabpanel" aria-labelledby={`demo-tab-${active}`} className="mt-3">
          <DemoWorldProvider>
            <Suspense
              fallback={
                <div className="flex h-[577px] items-center justify-center rounded-[14px] border border-border/60 bg-surface-1 text-sm text-muted-foreground md:h-[557px] [@media(max-height:820px)]:md:h-[477px]">
                  {demos.loading}
                </div>
              }
            >
  <SceneBoundary
    key={`${active}-${run}`}
    fallback={
      <div className="flex aspect-[4/5] items-center justify-center rounded-[14px] border border-border/60 bg-surface-1 text-sm text-muted-foreground sm:aspect-[16/9]">
        <button type="button" onClick={() => setRun((n) => n + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 hover:text-foreground">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {demos.restart}
        </button>
      </div>
    }
  >
    <Scene />
  </SceneBoundary>
            </Suspense>
          </DemoWorldProvider>

          <div className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div>
              <p className="flex items-start gap-2 text-[13px] leading-snug text-muted-foreground">
                <MousePointerClick className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="text-foreground">{demos.tryIt}:</span> {scene.hint}
                </span>
              </p>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground sm:text-xl">{scene.title}</h3>
              <p className="mt-1.5 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{scene.body}</p>
            </div>
            <div className="flex items-center gap-2 lg:hidden">
              {next && (
                <button
                  type="button"
                  onClick={() => select(next)}
                  className="inline-flex min-h-11 flex-1 items-center justify-between gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex-none"
                >
                  <span>
                    {c.next}: <span className="text-foreground">{demos.tabs[next].label}</span>
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setRun((n) => n + 1)}
                aria-label={demos.restart}
                title={demos.restart}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground lg:col-start-2 lg:row-start-1 lg:max-w-[16rem] lg:text-right">{demos.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingStage;
