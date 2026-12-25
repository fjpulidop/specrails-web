import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Clock, Loader2, Maximize2, Play, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import { EpisodePoster } from "@/components/EpisodePoster";
import { FilmPlayer } from "@/films/FilmPlayer";
import { EPISODES, type Episode } from "@/films/episodes";
import { FILM_UI } from "@/films/film-copy";
import { wakeSound } from "@/films/sound";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSeo } from "@/hooks/useSeo";
import { useI18n } from "@/lib/i18n";
import { FEATURED_EPISODE, VIDEOS, VIDEOS_COPY, episodeLabel, type VideoEntry, type VideoId } from "@/lib/videos-copy";
import { cn } from "@/lib/utils";

/** Seconds before the next episode starts on its own. */
const AUTOPLAY_SECONDS = 5;

/** The episode shown first. */
const FEATURED = VIDEOS.find((v) => v.episode === FEATURED_EPISODE) ?? VIDEOS[0];

const PLACE_OF_PLAY = "absolute left-1/2 top-[68%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full";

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

export default function VideosPage() {
  const { languageId } = useI18n();
  const c = VIDEOS_COPY[languageId];
  useSeo({ title: c.seoTitle, description: c.intro, canonical: "https://specrails.dev/learn" });

  // `/learn?ep=5` opens on an episode, for links from elsewhere.
  const [address] = useSearchParams();
  const [selectedId, setSelectedId] = useState<VideoId>(() => (address.has("ep") && VIDEOS.find((v) => String(v.episode) === address.get("ep"))?.id) || FEATURED.id);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const closed = useRef(false);
  const primaryActionRef = useRef<HTMLButtonElement>(null);
  const full = useFullscreen(playerRef);
  const still = useReducedMotion();

  const selected = VIDEOS.find((v) => v.id === selectedId) ?? FEATURED;
  const sc = c.videos[selected.id];
  const [episode, setEpisode] = useState<Episode & { id: VideoId }>();
  const previous = VIDEOS.find((v) => v.episode === selected.episode - 1);
  const next = VIDEOS.find((v) => v.episode === selected.episode + 1);

  const start = useCallback((id: VideoId) => {
    setSelectedId(id);
    setPlaying(true);
    setEnded(false);
    setFailed(false);
    setCountdown(null);
    setReplayKey((k) => k + 1);
  }, []);

  /* Somebody asks for an episode: its sound has to begin in that press, and the whole of it has to be in sight. */
  const selectEpisode = useCallback(
    (id: VideoId) => {
      wakeSound();
      start(id);
      sectionRef.current?.scrollIntoView?.({ behavior: still ? "auto" : "smooth", block: "start" });
    },
    [start, still],
  );

  const closePlayer = () => {
    full.leave();
    closed.current = true;
    setPlaying(false);
    setEnded(false);
    setCountdown(null);
  };
  /* Who closes it goes on from its poster. */
  useEffect(() => {
    if (playing || !closed.current) return;
    closed.current = false;
    playRef.current?.focus({ preventScroll: true });
  }, [playing]);

  const replay = () => {
    wakeSound();
    start(selected.id);
  };

  /* Start the episode if needed and make its player as big as the screen. */
  const enterFullscreen = () => {
    if (!playing) selectEpisode(selected.id);
    full.toggle();
  };

  /* The script of the episode comes when it is asked for. */
  useEffect(() => {
    if (!playing) return;
    let gone = false;
    EPISODES[selected.id]().then(
      (loaded) => !gone && setEpisode({ id: selected.id, film: loaded.film, texts: loaded.texts }),
      () => {
        if (gone) return;
        setPlaying(false);
        setFailed(true);
      },
    );
    return () => {
      gone = true;
    };
  }, [playing, selected.id]);

  /* When the episode ends, offer the next one, and have it ready. */
  const finish = useCallback(() => {
    setEnded(true);
    setCountdown(next ? AUTOPLAY_SECONDS : null);
    if (next) void EPISODES[next.id]().catch(() => undefined);
  }, [next]);

  /* Autoplay countdown; any interaction with the overlay cancels it. */
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      // Nobody has asked for it: the page stays where it is.
      if (next) start(next.id);
      return;
    }
    const id = window.setTimeout(() => setCountdown((n) => (n === null ? null : n - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, next, start]);

  /* Move focus to the main action of the "Up next" overlay. */
  useEffect(() => {
    if (ended) primaryActionRef.current?.focus({ preventScroll: true });
  }, [ended]);

  const nextTitle = next ? c.videos[next.id].title : undefined;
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

        <section ref={sectionRef} aria-labelledby="featured-title" className="mt-12 scroll-mt-24">
          <div
            ref={playerRef}
            data-film-frame={playing ? "" : undefined}
            className={cn(
              "film-frame relative overflow-hidden rounded-frame border border-border/70 bg-surface-1 text-foreground shadow-glow-brand max-sm:portrait:rounded-none max-sm:portrait:border-x-0 max-lg:landscape:rounded-xl",
              full.on && "rounded-none border-0",
              full.filling && "fixed inset-0 z-[90] m-0 h-auto w-auto",
            )}
          >
            {playing ? (
              <>
                {episode?.id === selected.id ? (
                  <FilmPlayer
                    key={`${selected.id}-${replayKey}`}
                    film={episode.film}
                    texts={episode.texts}
                    onEnded={finish}
                    fullscreen={full}
                    className="peer absolute inset-0"
                  />
                ) : (
                  <div className="absolute inset-0">
                    <EpisodePoster entry={selected} featured />
                    <span className={PLACE_OF_PLAY}>
                      <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={closePlayer}
                  aria-label={c.close}
                  // It goes away with the buttons of the player, but never from under the pointer; a finger does not press what it does not see.
                  className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-background/80 text-muted-foreground backdrop-blur transition-opacity duration-300 hover:!opacity-100 hover:text-foreground focus-visible:!opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring peer-data-[idle]:opacity-0 [@media(hover:none)]:peer-data-[idle]:pointer-events-none"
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
                    className="absolute inset-0 z-10 flex items-center justify-center bg-background p-6 animate-in fade-in duration-500"
                  >
                    <div className="flex max-w-2xl flex-col items-center gap-4 text-center">
                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-brand-cyan">{c.upNext}</p>
                      <div aria-live="polite">
                        {next && nextTitle ? (
                          <>
                            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
                              {episodeLabel(languageId, c, next.episode)}
                            </p>
                            <p className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                              {nextTitle}
                            </p>
                          </>
                        ) : (
                          <p className="text-xl font-semibold tracking-tight text-foreground">{c.allEpisodes}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        {next ? (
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
                              onClick={() => selectEpisode(next.id)}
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
                ref={playRef}
                type="button"
                onClick={() => selectEpisode(selected.id)}
                aria-label={`${c.play}: ${sc.title}`}
                className="group absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <EpisodePoster entry={selected} featured />
                <span className={cn(PLACE_OF_PLAY, "bg-gradient-brand text-background shadow-glow-brand transition-transform group-hover:scale-110")}>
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
              {failed && <p role="alert" className="mt-3 text-sm text-foreground">{FILM_UI[languageId].failed}</p>}
            </div>
            <button
              type="button"
              onClick={enterFullscreen}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/70 px-4 text-sm text-muted-foreground transition-colors hover:border-brand-cyan/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Maximize2 className="h-4 w-4" />
              {c.fullscreen}
            </button>
          </div>

          {(previous || next) && (
            <nav aria-label={c.allEpisodes} className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-5">
              {previous ? (
                <button
                  type="button"
                  onClick={() => selectEpisode(previous.id)}
                  aria-label={`${c.prevEpisode}: ${c.videos[previous.id].title}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {c.prevEpisode}
                </button>
              ) : (
                <span />
              )}
              {next && (
                <button
                  type="button"
                  onClick={() => selectEpisode(next.id)}
                  aria-label={`${c.nextEpisode}: ${c.videos[next.id].title}`}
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
              return (
                <li
                  key={entry.id}
                  className={cn(
                    "relative flex min-w-0 flex-col overflow-hidden rounded-card border border-border/70 bg-surface-1",
                    "transition-colors focus-within:border-brand-cyan/50 hover:border-brand-cyan/40",
                  )}
                >
                  <div className="relative aspect-video">
                    <EpisodePoster entry={entry} />
                    <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand text-background" aria-hidden="true">
                        <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
                      </span>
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
                      <button
                          type="button"
                          onClick={() => selectEpisode(entry.id)}
                          aria-label={`${c.play}: ${v.title}`}
                          className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                        >
                          {v.title}
                        </button>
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
