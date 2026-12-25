import { Component, Suspense, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { StageScale } from "@/components/StageScale";
import { StageScene } from "@/components/demos/StageScene";
import { DEMO_COPY, type DemoId } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * A scene that fails must not take the page (and its headline) down with it:
 * a quiet placeholder shows instead and the rest of the page keeps working.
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

/** A scene of the app, running in its window. A new `run` starts it over. */
export function SceneWindow({ id, run, onRestart }: { id: DemoId; run: number; onRestart: () => void }) {
  const { languageId } = useI18n();
  const demos = DEMO_COPY[languageId];
  return (
    <StageScale>
      <Suspense
        fallback={
          <div className="flex h-[577px] items-center justify-center rounded-[14px] border border-border/60 bg-surface-1 text-sm text-muted-foreground md:h-[557px] lg:h-[calc(clamp(520px,calc(100svh-24rem),680px)+37px)] short:h-[calc(var(--stage-h)+37px)]">
            {demos.loading}
          </div>
        }
      >
        <SceneBoundary
          key={`${id}-${run}`}
          fallback={
            <div className="flex aspect-[4/5] items-center justify-center rounded-[14px] border border-border/60 bg-surface-1 text-sm text-muted-foreground sm:aspect-[16/10]">
              <button type="button" onClick={onRestart} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 hover:text-foreground">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {demos.restart}
              </button>
            </div>
          }
        >
          <StageScene id={id} />
        </SceneBoundary>
      </Suspense>
    </StageScale>
  );
}

/** Starts the scene over. */
export function RestartScene({ onRestart, className }: { onRestart: () => void; className?: string }) {
  const { languageId } = useI18n();
  const { restart } = DEMO_COPY[languageId];
  return (
    <button
      type="button"
      onClick={onRestart}
      aria-label={restart}
      title={restart}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <RotateCcw className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
