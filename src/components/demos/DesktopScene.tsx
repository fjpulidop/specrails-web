import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { DEMO_COPY } from "@/lib/demo-copy";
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

const APP_THEME = { dark: "graphite", light: "graphite-light" } as const;

/** Runs `start` when the page itself has finished loading, so the app never competes with it. */
function afterPageLoad(start: () => void): () => void {
  if (document.readyState === "complete") {
    start();
    return () => undefined;
  }
  window.addEventListener("load", start, { once: true });
  return () => window.removeEventListener("load", start);
}

export function DesktopScene({ scene }: { scene: string }) {
  const { languageId } = useI18n();
  const theme = useTheme();
  const demos = DEMO_COPY[languageId];
  const frame = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string>();
  const [ready, setReady] = useState(false);
  const appTheme = APP_THEME[theme];
  const themeNow = useRef(appTheme);
  themeNow.current = appTheme;

  // A new language starts the scene over; a new theme does not (below).
  useEffect(() => {
    setReady(false);
    return afterPageLoad(() =>
      setSrc(`/desktop-demo/demo.html?${new URLSearchParams({ scene, lang: languageId, theme: themeNow.current })}`),
    );
  }, [scene, languageId]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if ((event.data as { type?: string } | null)?.type === "specrails-demo:ready") setReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Also when it gets ready: the theme may have changed while it was loading.
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "specrails-demo:theme", theme: appTheme }, window.location.origin);
  }, [appTheme, ready]);

  return (
    <div className="app-replica relative h-[577px] overflow-hidden rounded-[14px] border border-app-line/10 bg-app-bg shadow-glow-brand md:h-[557px] lg:h-[calc(clamp(520px,calc(100svh-24rem),680px)+37px)] short:h-[calc(var(--stage-h)+37px)]">
      {src && (
        <iframe
          ref={frame}
          key={src}
          src={src}
          title={`Specrails Desktop: ${demos.tabs.intent.title}`}
          className={cn("absolute inset-0 h-full w-full border-0 transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0")}
        />
      )}
      {!ready && (
        <p role="status" className="absolute inset-0 flex items-center justify-center text-sm text-app-muted">
          {demos.loading}
        </p>
      )}
    </div>
  );
}

export default DesktopScene;
