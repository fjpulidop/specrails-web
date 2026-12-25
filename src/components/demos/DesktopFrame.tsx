import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { DemoWait } from "@/components/demos/DemoWait";
import { useTheme } from "@/hooks/useTheme";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * Specrails Desktop itself, not a drawing of it: the app's own demo build
 * (`public/desktop-demo`, made in specrails-desktop) in a frame. It runs the
 * real screens over an in-memory server, so whatever the visitor does there
 * answers as the app does and nothing leaves the page.
 *
 * The frame is asked for once the page has loaded, and stays covered until the
 * scene says it is on screen.
 */

/** The apps run whole, except for opening other pages: the pull requests of an example lead nowhere. */
export const DEMO_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-downloads";

/** A frame whose connection failed says nothing. After this long without its scene, the visitor can start it again. */
const PATIENCE_MS = 20_000;

const DESKTOP_THEME = { dark: "graphite", light: "graphite-light" } as const;
const PHONE_THEME = { dark: "dark", light: "light" } as const;

/** Runs `start` when the page itself has finished loading, so the app never competes with it. */
function afterPageLoad(start: () => void): () => void {
  if (document.readyState === "complete") {
    start();
    return () => undefined;
  }
  window.addEventListener("load", start, { once: true });
  return () => window.removeEventListener("load", start);
}

/** What the page and the app in the frame tell each other. */
export type DemoMessage = { type: `specrails-demo:${string}` } & Record<string, unknown>;

export interface AppDemo {
  frame: RefObject<HTMLIFrameElement>;
  src: string | undefined;
  ready: boolean;
  /** Why it is not there: it should have been by now, or a part of it did not come when it was needed. */
  trouble: "late" | "lost" | undefined;
  /** Changes each time it starts again: the frame's key, beside its address. */
  run: number;
  restart: () => void;
  send: (message: DemoMessage) => void;
}

/** The demo build of an app, in the page's language and theme. `onMessage` hears what it says beyond being ready. */
function useAppDemo(page: string, { scene, mission }: { scene?: string; mission?: string }, themes: Record<"dark" | "light", string>, onMessage?: (message: DemoMessage) => void): AppDemo {
  const { languageId } = useI18n();
  const theme = useTheme();
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string>();
  const [ready, setReady] = useState(false);
  const [trouble, setTrouble] = useState<AppDemo["trouble"]>();
  const [run, setRun] = useState(0);
  const appTheme = themes[theme];
  const themeNow = useRef(appTheme);
  themeNow.current = appTheme;
  const hears = useRef(onMessage);
  hears.current = onMessage;

  const send = useCallback((message: DemoMessage) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);

  // A new language starts the scene over; a new theme does not (below).
  useEffect(() => {
    setReady(false);
    setTrouble(undefined);
    return afterPageLoad(() =>
      setSrc(`${page}?${new URLSearchParams({ ...(scene ? { scene } : {}), ...(mission ? { mission } : {}), lang: languageId, theme: themeNow.current })}`),
    );
  }, [page, scene, mission, languageId]);

  useEffect(() => {
    if (!src || ready || trouble) return;
    const timer = window.setTimeout(() => setTrouble("late"), PATIENCE_MS);
    return () => window.clearTimeout(timer);
  }, [src, run, ready, trouble]);
  const restart = useCallback(() => {
    setTrouble(undefined);
    setRun((now) => now + 1);
  }, []);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const message = event.data as DemoMessage | null;
      if (message?.type === "specrails-demo:ready" || message?.type === "specrails-demo:lost") {
        const there = message.type === "specrails-demo:ready";
        setReady(there);
        setTrouble(there ? undefined : "lost");
      } else if (typeof message?.type === "string" && message.type.startsWith("specrails-demo:")) hears.current?.(message);
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  // Also when it gets ready: the theme may have changed while it was loading.
  useEffect(() => {
    if (ready) send({ type: "specrails-demo:theme", theme: appTheme });
  }, [appTheme, ready, send]);

  return { frame, src, ready, trouble, run, restart, send };
}

/** One scene of Specrails Desktop; with a `mission` of it, opened there. */
export const useDesktopDemo = (scene: string, onMessage?: (message: DemoMessage) => void, mission?: string): AppDemo => useAppDemo("/desktop-demo/demo.html", { scene, mission }, DESKTOP_THEME, onMessage);

/** Specrails Companion, linked to whatever Desktop the page passes its frames to (`public/companion-demo`, made in specrails-companion). */
export const usePhoneDemo = (onMessage: (message: DemoMessage) => void): AppDemo => useAppDemo("/companion-demo/index.html", {}, PHONE_THEME, onMessage);

/** The height of the stage a scene fills. */
export const STAGE_HEIGHT = "h-[577px] md:h-[var(--stage-h)] lg:h-[calc(clamp(520px,calc(100svh-24rem),680px)+37px)] short:h-[calc(var(--stage-h)+37px)]";

export function DesktopFrame({ demo, title, className }: { demo: AppDemo; title: string; className?: string }) {
  const { frame, src, ready, run } = demo;
  return (
    <div className={cn("app-window relative overflow-hidden rounded-[14px] border border-app-line/10 bg-app-bg shadow-glow-brand", className)}>
      {src && (
        <iframe
          ref={frame}
          key={`${src} ${run}`}
          src={src}
          sandbox={DEMO_SANDBOX}
          title={`Specrails Desktop: ${title}`}
          className={cn("absolute inset-0 h-full w-full border-0 transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0")}
        />
      )}
      {!ready && <DemoWait demo={demo} className="text-sm text-app-muted" />}
    </div>
  );
}
