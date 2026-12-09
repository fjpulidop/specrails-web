import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCheck,
  FileText,
  FolderGit2,
  GitBranch,
  MessageSquare,
  Play,
  LayoutGrid,
  Monitor,
  Network,
  ScanLine,
  SquareTerminal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { DemoId } from "@/lib/demo-copy";
import { LANDING_COPY } from "@/lib/landing-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";

const featureIcons = [
  FolderGit2,
  MessageSquare,
  LayoutGrid,
  GitBranch,
  SquareTerminal,
  ScanLine,
  Monitor,
  FileText,
  Network,
];
const featureGuides = [
  "getting-started-multiple-repositories",
  "missions-steering-and-receipts",
  "missions-review-and-delivery",
  "insights-background-processes",
  "missions-browser-and-capture",
  "missions-mission-windows",
  "insights-code-explorer",
  "integrations-mcp-server",
  "getting-started-the-dashboard-tour",
];
const stepIcons = [MessageSquare, FileText, Network, CheckCheck];

/** The replica scene that shows each workflow step and each feature, if any. */
const stepScenes: DemoId[] = ["intent", "intent", "loops", "rails"];
const featureScenes: (DemoId | null)[] = [
  "projects",
  "intent",
  "rails",
  "observability",
  null,
  null,
  null,
  "mcp",
  "providers",
];

/** Jumps to the live stage with that scene open. */
function SeeItLive({ scene, label }: { scene: DemoId; label: string }) {
  return (
    <Link
      to={`/#demo-${scene}`}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full text-[13px] font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8"
    >
      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
      {label}
    </Link>
  );
}

/**
 * The app in one index: the path of a piece of work as a rail of four stops,
 * next to everything that surrounds the agent. Rows are not a brochure: each
 * one opens the matching scene of the live replica, or its guide.
 */
export function ProductIndex({ scenes }: { scenes?: readonly DemoId[] }) {
  const { languageId } = useI18n();
  const c = PRODUCT_COPY[languageId];
  const l = LANDING_COPY[languageId];
  return (
    <section
      id="specs"
      className="-mx-5 scroll-mt-20 border-y border-border bg-surface-1/50 px-5 py-16 sm:-mx-8 sm:px-8 sm:py-24"
    >
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-4 font-mono text-xs text-muted-foreground">{c.workflow}</p>
          <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {c.workflowTitle}
          </h2>
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
            {c.workflowBody}
          </p>
          <ol className="relative mt-9">
            {/* The rail the four stops sit on. */}
            <span
              className="absolute bottom-3 left-[15px] top-3 w-px bg-border"
              aria-hidden="true"
            />
            {c.steps.map((step, index) => {
              const Icon = stepIcons[index];
              return (
                <li key={index} className="relative flex gap-4 pb-6 last:pb-0">
                  <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                    <Icon className="h-3.5 w-3.5 text-foreground" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 pt-1">
                    <h3 className="flex items-baseline gap-2 font-medium">
                      <span className="font-mono text-[10px] text-muted-foreground" aria-hidden="true">
                        0{index + 1}
                      </span>
                      {step.title}
                    </h3>
                    <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
                      {step.body}
                    </p>
                    <SeeItLive scene={stepScenes[index]} label={l.showMe} />
                  </div>
                </li>
              );
            })}
          </ol>
          <p id="loops" className="mt-7 scroll-mt-24 text-pretty text-sm leading-relaxed text-muted-foreground">
            {c.loopNote}{" "}
            <Link
              to="/docs/pipeline-the-loop-builder"
              className="inline-flex items-center gap-1 whitespace-nowrap text-foreground underline-offset-4 hover:underline"
            >
              Loop Builder
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>

        <div id="engineering" className="scroll-mt-24">
          <h2 className="text-balance text-xl font-semibold tracking-tight sm:text-2xl">{l.indexTitle}</h2>
          <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground">
            {c.featureIntro}
          </p>
          <ul className="mt-7 border-t border-border">
            {c.features.map((feature, index) => {
              const Icon = featureIcons[index];
              const mapped = featureScenes[index];
              // A phone shows only some of the scenes.
              const scene = mapped && (!scenes || scenes.includes(mapped)) ? mapped : null;
              return (
                <li
                  key={index}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-b border-border py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-x-5"
                >
                  <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0">
                    <h3 className="text-pretty font-medium">{feature.title}</h3>
                    <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">
                      {feature.body}
                    </p>
                  </div>
                  <div className="col-start-2 mt-1 flex items-center gap-5 sm:col-start-3 sm:mt-0 sm:flex-col sm:items-end sm:gap-0.5">
                    {scene && <SeeItLive scene={scene} label={l.showMe} />}
                    <Link
                      to={`/docs/${featureGuides[index]}`}
                      className="inline-flex min-h-11 items-center gap-1 rounded-full text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8"
                    >
                      {l.guide}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function DocumentationShowcase() {
  const { languageId, content } = useI18n();
  const c = PRODUCT_COPY[languageId];
  return (
    <section className="mx-auto mb-20 mt-16 grid max-w-6xl gap-6 rounded-2xl border border-border bg-surface-1 p-7 sm:mb-28 sm:mt-24 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <BookOpen className="mb-5 h-5 w-5 text-brand-cyan" aria-hidden="true" />
        <h2 className="text-balance text-2xl font-semibold tracking-tight">{c.docsTitle}</h2>
        <p className="mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
          {c.docsBody}
        </p>
      </div>
      <Button
        asChild
        variant="outline"
        className="h-12 w-fit rounded-full px-6"
      >
        <Link to="/docs">
          {content.nav.docs}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}
