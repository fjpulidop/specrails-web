import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Maximize2, Play, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { icons } from "@/lib/episode-icons";
import series from "@/lib/episodes.json";
import { useSeo } from "@/hooks/useSeo";
import { useI18n } from "@/lib/i18n";
import { FEATURED_EPISODE, VIDEOS, VIDEOS_COPY, videoTime, episodeLabel, type VideoEntry, type VideoId } from "@/lib/videos-copy";
import { cn } from "@/lib/utils";

/** Message an embedded episode (`?embed=1`) posts to this page when it ends. */
const ENDED_MESSAGE = "specrails:video-ended";
/** Seconds before the next episode starts on its own. */
const AUTOPLAY_SECONDS = 5;

const AVAILABLE = VIDEOS.filter((v) => v.src);
/** The episode shown first: the featured one, else the latest that can be played. */
const FEATURED = AVAILABLE.find((v) => v.episode === FEATURED_EPISODE) ?? AVAILABLE[AVAILABLE.length - 1] ?? VIDEOS[0];

/* Show the same sequence as the player before loading the iframe. */
function EpisodePoster({ entry, featured }: { entry: VideoEntry; featured?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-surface-0">
      <div className="hero-glow absolute inset-0 opacity-90" aria-hidden="true" />
      <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-3", featured && "bottom-[32%]")}>
        <div className="flex items-center gap-3 text-brand-cyan" aria-hidden="true">
          {icons[entry.episode].map((Icon, i) => <Icon key={i} className={featured ? "h-7 w-7 sm:h-12 sm:w-12" : "h-6 w-6"} />)}
        </div>
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
          EP.{String(entry.episode).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

/* A ring that empties as the autoplay countdown runs out. */
function CountdownRing({ left }: { left: number }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90" aria-hidden="true">
      <circle cx="24" cy="24" r={r} fill="none" strokeWidth="3" className="stroke-border" />
      <circle
        cx="24"
        cy="24"
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - left / AUTOPLAY_SECONDS)}
        className="stroke-brand-cyan motion-safe:transition-[stroke-dashoffset] motion-safe:duration-1000 motion-safe:ease-linear"
      />
    </svg>
  );
}

type FullscreenTarget = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

export default function VideosPage() {
  const { languageId } = useI18n();
  const c = VIDEOS_COPY[languageId];
  useSeo({ title: c.seoTitle, description: c.intro, canonical: "https://specrails.dev/learn" });

  const [selectedId, setSelectedId] = useState<VideoId>(FEATURED.id);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const primaryActionRef = useRef<HTMLButtonElement>(null);

  const selected = VIDEOS.find((v) => v.id === selectedId) ?? FEATURED;
  const locale = series.locales[languageId];
  const sc = c.videos[selected.id];
  const playerSrc = selected.src ? `${selected.src}?lang=${languageId}` : undefined;
  const availIndex = AVAILABLE.findIndex((v) => v.id === selected.id);
  const prevAvail = availIndex > 0 ? AVAILABLE[availIndex - 1] : undefined;
  const nextAvail = availIndex >= 0 ? AVAILABLE[availIndex + 1] : undefined;
  /* the episode that follows in the series, available or not */
  const nextInSeries = VIDEOS.find((v) => v.episode === selected.episode + 1);

  const selectEpisode = useCallback((id: VideoId) => {
    setSelectedId(id);
    setPlaying(true);
    setEnded(false);
    setCountdown(null);
    setReplayKey((k) => k + 1);
    sectionRef.current?.scrollIntoView?.({ behavior: "instant", block: "start" });
  }, []);

  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded]);

  const closePlayer = () => {
    setExpanded(false);
    if (document.fullscreenElement === playerRef.current) void document.exitFullscreen();
    setPlaying(false);
    setEnded(false);
    setCountdown(null);
  };

  const replay = () => {
    setEnded(false);
    setCountdown(null);
    setReplayKey((k) => k + 1);
  };

  /* Start the episode if needed and put the embedded player itself into fullscreen. */
  const enterFullscreen = () => {
    if (!playing) setPlaying(true);
    const el = playerRef.current as FullscreenTarget | null;
    if (!el) return;
    try {
      const request = el.requestFullscreen ?? el.webkitRequestFullscreen;
      if (!request) return setExpanded(true);
      const result = request.call(el);
      if (result && typeof (result as Promise<void>).catch === "function") (result as Promise<void>).catch(() => setExpanded(true));
    } catch {
      setExpanded(true);
    }
  };

  /* When the embedded episode ends, offer the next one. */
  useEffect(() => {
    if (!playing) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: unknown; episode?: unknown } | null;
      if (!data || data.type !== ENDED_MESSAGE) return;
      if (typeof data.episode === "number" && data.episode !== selected.episode) return;
      setEnded(true);
      const nextReady = nextInSeries?.src !== undefined;
      setCountdown(nextReady ? AUTOPLAY_SECONDS : null);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [playing, selected.episode, nextInSeries]);

  /* Autoplay countdown; any interaction with the overlay cancels it. */
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      if (nextInSeries?.src) selectEpisode(nextInSeries.id);
      return;
    }
    const id = window.setTimeout(() => setCountdown((n) => (n === null ? null : n - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, nextInSeries, selectEpisode]);

  /* Move focus to the main action of the "Up next" overlay. */
  useEffect(() => {
    if (ended) primaryActionRef.current?.focus();
  }, [ended]);

  const nextTitle = nextInSeries ? c.videos[nextInSeries.id].title : undefined;
  const others = VIDEOS.filter((v) => v.id !== selected.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-24 pt-32 outline-none sm:px-8">
        <header className="max-w-2xl">
          <p className="eyebrow">{c.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">{c.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{c.intro}</p>
        </header>

        <section ref={sectionRef} aria-labelledby="featured-title" className="mt-12 scroll-mt-28">
          <div
            ref={playerRef}
            className={expanded ? "fixed inset-0 z-[100] bg-background" : "relative aspect-video overflow-hidden rounded-frame border border-border/70 bg-surface-1 shadow-glow-brand"}
          >
            {playing && playerSrc ? (
              <>
                <iframe
                  key={`${selected.id}-${replayKey}`}
                  src={`${playerSrc}&embed=1`}
                  title={`${c.playerTitle}: ${sc.title}`}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
                <button
                  type="button"
                  onClick={expanded ? () => setExpanded(false) : closePlayer}
                  aria-label={c.close}
                  className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-background/80 text-muted-foreground backdrop-blur hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" />
                </button>
                {ended && (
                  <div
                    role="region"
                    aria-label={c.upNext}
                    onPointerDown={() => setCountdown(null)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter" && e.key !== " ") setCountdown(null);
                    }}
                    className="absolute inset-0 z-10 flex items-center justify-center bg-background/85 p-6 backdrop-blur-sm"
                  >
                    <div className="flex max-w-md flex-col items-center gap-4 text-center">
                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand-cyan">{c.upNext}</p>
                      <div aria-live="polite">
                        {nextInSeries && nextTitle ? (
                          <>
                            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                              {episodeLabel(languageId, c, nextInSeries.episode)}
                            </p>
                            <p className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                              {nextInSeries.src ? nextTitle : `${c.comingSoon}: ${nextTitle}`}
                            </p>
                          </>
                        ) : (
                          <p className="text-xl font-semibold tracking-tight text-foreground">{c.allEpisodes}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        {nextInSeries?.src ? (
                          <>
                            {countdown !== null && (
                              <span className="relative flex h-12 w-12 items-center justify-center">
                                <CountdownRing left={countdown} />
                                <span className="absolute font-mono text-sm text-foreground" aria-hidden="true">
                                  {countdown}
                                </span>
                              </span>
                            )}
                            <Button
                              ref={primaryActionRef}
                              type="button"
                              variant="gradient"
                              size="lg"
                              onClick={() => selectEpisode(nextInSeries.id)}
                              className="min-h-11 rounded-full"
                            >
                              <Play fill="currentColor" />
                              {c.watchNext}
                            </Button>
                            <Button type="button" variant="outline" size="lg" onClick={replay} className="min-h-11 rounded-full">
                              <RotateCcw />
                              {c.replay}
                            </Button>
                            {countdown !== null && (
                              <Button type="button" variant="ghost" size="lg" onClick={() => setCountdown(null)} className="min-h-11 rounded-full">
                                {c.cancel}
                              </Button>
                            )}
                          </>
                        ) : (
                          <>
                            <Button
                              ref={primaryActionRef}
                              type="button"
                              variant="outline"
                              size="lg"
                              onClick={replay}
                              className="min-h-11 rounded-full"
                            >
                              <RotateCcw />
                              {c.replay}
                            </Button>
                            <Button asChild variant="ghost" size="lg" className="min-h-11 rounded-full">
                              <a href="#episodes">{c.allEpisodes}</a>
                            </Button>
                          </>
                        )}
                      </div>
                      {countdown !== null && countdown > 0 && (
                        <p className="text-sm text-muted-foreground">{c.startsIn.replace("{n}", String(countdown))}</p>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => setPlaying(true)}
                aria-label={`${c.play}: ${sc.title}`}
                className="group absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <EpisodePoster entry={selected} featured />
                <span className="absolute left-1/2 top-[68%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-brand text-background shadow-glow-brand transition-transform group-hover:scale-110">
                  <Play className="ml-1 h-7 w-7" fill="currentColor" />
                </span>
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand-cyan">
                {episodeLabel(languageId, c, selected.episode)}
                {selected.duration && (
                  <span className="ml-3 inline-flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" /> {selected.duration}
                  </span>
                )}
              </p>
              <h2 id="featured-title" className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{sc.title}</h2>
              <p className="mt-2 text-muted-foreground">{sc.summary}</p>
              <p className="mt-3 text-xs text-muted-foreground">{locale.guide} · Desktop {series.version} · <time dateTime={series.date}>{series.date}</time></p>
              <details key={selected.id} className="mt-4">
                <summary className="cursor-pointer text-brand-cyan">{locale.transcript}</summary>
                <ol className="mt-3 space-y-2">
                  {locale.episodes[selected.id].steps.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="font-mono text-muted-foreground">{videoTime(i * series.seconds)}</span>
                      <span>{step}<code className="block text-xs text-muted-foreground">{series.examples[selected.id][i]}</code></span>
                    </li>
                  ))}
                </ol>
              </details>
            </div>
            {playerSrc && (
              <button
                type="button"
                onClick={enterFullscreen}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/70 px-4 text-sm text-muted-foreground transition-colors hover:border-brand-cyan/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Maximize2 className="h-4 w-4" />
                {c.fullscreen}
              </button>
            )}
          </div>

          {(prevAvail || nextAvail) && (
            <nav aria-label={c.allEpisodes} className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-5">
              {prevAvail ? (
                <button
                  type="button"
                  onClick={() => selectEpisode(prevAvail.id)}
                  aria-label={`${c.prevEpisode}: ${c.videos[prevAvail.id].title}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {c.prevEpisode}
                </button>
              ) : (
                <span />
              )}
              {nextAvail && (
                <button
                  type="button"
                  onClick={() => selectEpisode(nextAvail.id)}
                  aria-label={`${c.nextEpisode}: ${c.videos[nextAvail.id].title}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.nextEpisode}
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </nav>
          )}
        </section>

        <section id="episodes" aria-labelledby="episodes-title" className="mt-20 scroll-mt-28">
          <h2 id="episodes-title" className="text-xl font-semibold tracking-tight text-foreground">{c.moreEpisodes}</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((entry) => {
              const v = c.videos[entry.id];
              const available = Boolean(entry.src);
              return (
                <li
                  key={entry.id}
                  className={cn(
                    "relative flex min-w-0 flex-col overflow-hidden rounded-card border border-border/70 bg-surface-1",
                    available && "transition-colors focus-within:border-brand-cyan/50 hover:border-brand-cyan/40",
                  )}
                >
                  <div className="relative aspect-video">
                    <EpisodePoster entry={entry} />
                    {available ? (
                      <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand text-background" aria-hidden="true">
                        <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
                      </span>
                    ) : (
                      <span className="absolute right-3 top-3 rounded-full border border-border/70 bg-background/80 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground backdrop-blur">
                        {c.comingSoon}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand-cyan">
                      {episodeLabel(languageId, c, entry.episode)}
                      {entry.duration && (
                        <span className="ml-3 inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" /> {entry.duration}
                        </span>
                      )}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
                      {available ? (
                        <button
                          type="button"
                          onClick={() => selectEpisode(entry.id)}
                          aria-label={`${c.play}: ${v.title}`}
                          className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                        >
                          {v.title}
                        </button>
                      ) : (
                        v.title
                      )}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.summary}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <FooterSection />
    </div>
  );
}
