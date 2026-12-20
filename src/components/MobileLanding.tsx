import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Check, RotateCcw, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CompanionPhone } from "@/components/demos/CompanionDemo";
import { MOMENT_ICONS } from "@/components/demos/companion/CompanionPair";
import { deriveMirror } from "@/components/demos/companion/mirror";
import { MOMENTS } from "@/components/demos/companion/model";
import { useCompanionDemo } from "@/components/demos/companion/useCompanionDemo";
import { isPhoneScene, PHONE_SCENES, type PhoneSceneId } from "@/components/demos/scenes";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { DEMO_COPY } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/*
 * The landing on a phone. Nobody can install Desktop here, so the page opens
 * on the part of Specrails that belongs in this hand: Companion, playable and
 * filling the screen. Desktop follows as a whole window playing by itself, and
 * the call to action is to take Specrails to the computer.
 */

const SITE = "https://specrails.dev/";

/** Shares the site, or copies its link where there is no share sheet. */
function SendToComputer({ className }: { className?: string }) {
  const { languageId } = useI18n();
  const m = MOBILE_COPY[languageId];
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (state !== "copied") return;
    const id = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(id);
  }, [state]);

  const send = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Specrails", url: SITE });
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if ((error as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(SITE);
      setState("copied");
    } catch {
      setState("manual");
    }
  };

  return (
    <div className={className}>
      <Button onClick={() => void send()} className="h-12 w-full rounded-full px-5">
        {state === "copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share className="h-4 w-4" aria-hidden="true" />}
        <span aria-live="polite">{state === "copied" ? m.copied : m.send}</span>
      </Button>
      {state === "manual" && <p className="mt-2 select-all text-center text-sm text-foreground">specrails.dev</p>}
    </div>
  );
}

function CompanionHero() {
  const { languageId } = useI18n();
  const product = PRODUCT_COPY[languageId];
  const companion = COMPANION_COPY[languageId];
  const labels = COMPANION_DEMO_COPY[languageId];
  const m = MOBILE_COPY[languageId];
  const demo = useCompanionDemo();
  const { s, t, act, mode, restart } = demo;
  const mirror = useMemo(() => deriveMirror(s, t), [s, t]);

  return (
    <section id="hero" aria-labelledby="hero-title" className="pb-14 pt-[5.25rem]">
      <h1 id="hero-title" className="text-balance text-2xl font-semibold leading-[1.15] tracking-[-0.02em]">
        {product.title} <span className="text-muted-foreground">{product.accent}</span>
      </h1>
      <p className="mt-1.5 text-pretty text-sm leading-snug text-muted-foreground">{m.lead}</p>

      <div id="companion" className="mx-auto mt-4 w-full max-w-[26rem] scroll-mt-[5.25rem]">
        <CompanionPhone demo={demo} label={labels.phoneLabel} frameless />
        <p className="sr-only" aria-live="polite">
          {mode === "auto" ? labels.auto : labels.manual}
        </p>
      </div>

      <ul className="-mx-5 mt-4 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={companion.demoTitle}>
        {MOMENTS.map((moment, index) => {
          const Icon = MOMENT_ICONS[moment];
          const active = mirror.focus === moment;
          return (
            <li key={moment} className="shrink-0 snap-start">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  act({ type: "jump", moment });
                  document.getElementById("companion")?.scrollIntoView?.({ block: "start", behavior: "smooth" });
                }}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "border-foreground/40 bg-surface-2 text-foreground" : "border-border text-muted-foreground",
                )}
              >
                {mirror.decided[moment] ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
                {companion.moments[index].title}
              </button>
            </li>
          );
        })}
        <li className="shrink-0 snap-start">
          <button
            type="button"
            onClick={restart}
            aria-label={labels.replay}
            title={labels.replay}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </li>
      </ul>

      <div className="mx-auto mt-8 flex max-w-[26rem] flex-col gap-3">
        <SendToComputer />
        <p className="text-sm leading-relaxed text-muted-foreground">{product.companionBody}</p>
        <Button asChild variant="outline" className="h-12 rounded-full">
          <a href="/companion-app/">
            {m.tryCompanion}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
        <Link to="/companion" className="inline-flex min-h-11 items-center justify-center text-sm text-muted-foreground underline-offset-4 hover:underline">
          {companion.discover}
        </Link>
      </div>
    </section>
  );
}

/** The width the Desktop window is laid out at inside its frame, and each scene's height there. */
const FRAME_W = 800;
const FRAME_H: Record<PhoneSceneId, number> = { intent: 560, rails: 660, loops: 668 };

/** A whole Desktop window, scaled to the phone and playing by itself. Loads when it comes near. */
function DesktopWindow({ scene, run, label }: { scene: PhoneSceneId; run: number; label: string }) {
  const { languageId } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const height = FRAME_H[scene];

  useEffect(() => {
    const node = box.current;
    if (!node || typeof ResizeObserver === "undefined" || typeof IntersectionObserver === "undefined") return;
    const size = new ResizeObserver(() => setWidth(node.clientWidth));
    size.observe(node);
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        sight.disconnect();
      },
      { rootMargin: "200px" },
    );
    sight.observe(node);
    return () => {
      size.disconnect();
      sight.disconnect();
    };
  }, []);

  const scale = width / FRAME_W;
  return (
    <div ref={box} className="relative w-full overflow-hidden" style={{ aspectRatio: `${FRAME_W} / ${height}` }}>
      {near && width > 0 && (
        <iframe
          key={`${scene}-${run}-${languageId}`}
          src={`/replica/${scene}`}
          title={label}
          tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: FRAME_W, height, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}

function DesktopPreview() {
  const { languageId } = useI18n();
  const { hash } = useLocation();
  const m = MOBILE_COPY[languageId];
  const demos = DEMO_COPY[languageId];
  const [scene, setScene] = useState<PhoneSceneId>(PHONE_SCENES[0]);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);

  // "See it live" (`#demo-rails`) opens that scene here.
  useEffect(() => {
    const id = hash.startsWith("#demo-") ? hash.slice(6) : "";
    if (!isPhoneScene(id)) return;
    setScene(id);
    ref.current?.scrollIntoView?.({ block: "start", behavior: "smooth" });
  }, [hash]);

  const copy = demos.tabs[scene];
  return (
    <section ref={ref} id="product" aria-labelledby="desktop-title" className="scroll-mt-16 border-t border-border py-14">
      <h2 id="desktop-title" className="text-balance text-3xl font-semibold leading-tight tracking-tight">
        {m.deskTitle}
      </h2>
      <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted-foreground">{m.deskBody}</p>
      <p className="mt-2 text-sm">{demos.tryIt}</p>

      <div role="group" aria-label={m.scenes} className="mt-6 grid grid-cols-3 gap-1 rounded-full border border-border p-1">
        {PHONE_SCENES.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === scene}
            onClick={() => setScene(id)}
            className={cn(
              "min-h-11 truncate rounded-full px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              id === scene ? "bg-surface-2 text-foreground" : "text-muted-foreground",
            )}
          >
            {demos.tabs[id].label}
          </button>
        ))}
      </div>

      <div className="-mx-3 mt-4">
        <DesktopWindow scene={scene} run={run} label={copy.title} />
      </div>

      <div className="mt-4 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{copy.title}</h3>
          <p className="mt-1 text-pretty text-sm leading-relaxed text-muted-foreground">{copy.body}</p>
        </div>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          aria-label={demos.restart}
          title={demos.restart}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">{m.deskHint}</p>
      <SendToComputer className="mx-auto mt-3 max-w-[26rem]" />
    </section>
  );
}

export function MobileLanding() {
  return (
    <>
      <CompanionHero />
      <DesktopPreview />
    </>
  );
}

export default MobileLanding;
