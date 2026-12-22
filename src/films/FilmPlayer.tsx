import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { AgentTerminal, type AgentSession } from "@/components/demos/AgentTerminal";
import { DEMO_SANDBOX, type DemoMessage } from "@/components/demos/DesktopFrame";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { StageClock } from "@/films/clock";
import { APP, Director, type Moment } from "@/films/director";
import type { StageWindow } from "@/films/hands";
import { FILM_UI } from "@/films/film-copy";
import { timeline, type Film, type FilmTexts, type Stage } from "@/films/script";
import { FilmSound } from "@/films/sound";
import { useI18n, type LanguageId } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * A film of the Learn series. It is not a recording: the two apps run in it, in
 * the visitor's language, and a script moves the hand, the camera and the
 * pencil over them. The sheet has two shapes: wide, with the line in the
 * margin, and tall, for a phone, with the line under the window.
 */
const SHEETS = {
  wide: { width: 1920, height: 1080, box: { x: 490, y: 118, width: APP.width * 1.14, height: APP.height * 1.14 }, phone: { x: 1428, y: 112, scale: 0.94 } },
  tall: { width: 1080, height: 1350, box: { x: 0, y: 0, width: 1080, height: 930 }, phone: { x: 322, y: 30, scale: 0.98 } },
} as const;
const PHONE = { width: 402, height: 874, status: 54 };
const FONTS = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&family=Kalam:wght@400&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap";
const EMPTY: AgentSession = { project: "my-saas-app", lines: [], busy: false, suggestions: [] };
const SERIF = "font-['Newsreader',Georgia,'Songti_SC','Hiragino_Mincho_ProN',serif]";
const PLEX = "font-['IBM_Plex_Mono',ui-monospace,Menlo,monospace]";

type ClockHost = Window & { specrailsDemoClock?: StageClock };

function loadFonts(): void {
  if (document.querySelector(`link[href="${FONTS}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONTS;
  document.head.append(link);
}

const mark = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const storyTime = (language: LanguageId, time: string) =>
  new Intl.DateTimeFormat(language, { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(`${time}:00`));

type Status = "loading" | "playing" | "paused" | "ended";

export interface FilmPlayerProps {
  film: Film;
  texts: FilmTexts;
  onEnded?: () => void;
  /** Starts at this second. */
  at?: number;
  className?: string;
}

/** Plays as soon as it is on the page: put it there when the visitor presses play. */
export function FilmPlayer({ film, texts, onEnded, at = 0, className }: FilmPlayerProps) {
  const { languageId } = useI18n();
  const ui = FILM_UI[languageId];
  const text = texts[languageId];
  const line = useMemo(() => timeline(film, texts), [film, texts]);

  const shell = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [take, setTake] = useState({ from: at, id: 0 });
  const [status, setStatus] = useState<Status>("loading");
  const statusNow = useRef(status);
  statusNow.current = status;
  const [silent, setSilent] = useState(false);
  const [muted, setMuted] = useState(false);
  const [moment, setMoment] = useState<Moment>({ phase: "title", view: film.view ?? "desktop", time: film.from });
  const [session, setSession] = useState(EMPTY);
  const sessionNow = useRef(session);
  const [typed, setTyped] = useState("");
  const [aimed, setAimed] = useState<boolean>();

  const sound = useMemo(() => new FilmSound(film.music?.src), [film]);
  const camera = useRef<HTMLDivElement>(null);
  const marks = useRef<SVGSVGElement>(null);
  const frames = { desktop: useRef<HTMLIFrameElement>(null), phone: useRef<HTMLIFrameElement>(null) };
  const cursors = { desktop: useRef<HTMLDivElement>(null), phone: useRef<HTMLDivElement>(null) };
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [sources, setSources] = useState<Partial<Record<Stage, string>>>({});
  const second = useRef(0);
  const withPhone = useMemo(() => film.view === "both" || film.beats.some((beat) => beat.acts?.some((act) => act.do === "show" && act.view === "both")), [film]);

  const kind = size.width > 0 && size.width / size.height < 1.2 ? "tall" : "wide";
  const sheet = SHEETS[kind];
  const scale = Math.min(size.width / sheet.width, size.height / sheet.height);

  useEffect(loadFonts, []);
  useEffect(() => () => sound.close(), [sound]);
  useLayoutEffect(() => {
    const element = shell.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pause = useCallback(() => setStatus((now) => (now === "playing" ? "paused" : now)), []);
  const resume = useCallback(() => setStatus((now) => (now === "paused" ? "playing" : now)), []);
  const seek = useCallback((to: number) => {
    setStatus("loading");
    setTake(({ id }) => ({ from: Math.max(0, to), id: id + 1 }));
  }, []);
  const toggle = useCallback(() => {
    if (statusNow.current === "ended") seek(0);
    else if (statusNow.current === "paused") resume();
    else pause();
  }, [pause, resume, seek]);
  const fullscreen = useCallback(() => {
    const element = shell.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else if (element?.requestFullscreen) void element.requestFullscreen().catch(() => undefined);
    else element?.webkitRequestFullscreen?.();
  }, []);

  /* One showing: the apps load with the clock of the film, live up to the second asked for, and it plays. */
  const ready = size.width > 0;
  useEffect(() => {
    if (!ready) return;
    const clock = new StageClock();
    const host = window as ClockHost;
    host.specrailsDemoClock = clock;
    let gone = false;
    let request = 0;
    setMoment({ phase: "title", view: film.view ?? "desktop", time: film.from });
    sessionNow.current = EMPTY;
    setSession(EMPTY);
    setTyped("");
    setAimed(undefined);

    const windowOf = (stage: Stage) => (frames[stage].current?.contentWindow as StageWindow | null) ?? null;
    const post = (stage: Stage, message: DemoMessage) => windowOf(stage)?.postMessage(message, window.location.origin);
    const opened = { desktop: false, phone: !withPhone };
    const listen = (event: MessageEvent) => {
      const from = (["desktop", "phone"] as const).find((stage) => event.source === windowOf(stage));
      const message = event.data as DemoMessage | null;
      if (!from || typeof message?.type !== "string") return;
      if (message.type === "specrails-demo:ready") opened[from] = true;
      if (message.type === "specrails-demo:phone") post(from === "phone" ? "desktop" : "phone", message);
      if (message.type === "specrails-demo:session") {
        sessionNow.current = message.session as AgentSession;
        setSession(sessionNow.current);
        setAimed(undefined);
      }
    };
    window.addEventListener("message", listen);

    const director = new Director(
      film,
      text,
      line,
      clock,
      {
        camera: camera.current!,
        box: sheet.box,
        cursor: { desktop: cursors.desktop.current, phone: cursors.phone.current },
        marks: marks.current!,
        window: windowOf,
        terminal: {
          suggestion: () => (sessionNow.current.busy ? "" : (sessionNow.current.suggestions[0]?.text ?? "")),
          type: setTyped,
          send: (words) => {
            setTyped("");
            sessionNow.current = { ...sessionNow.current, busy: true };
            post("desktop", { type: "specrails-demo:prompt", text: words });
          },
          aim: setAimed,
          answer: (yes) => post("desktop", { type: "specrails-demo:answer", yes }),
          resting: () => {
            const { busy, lines } = sessionNow.current;
            const last = lines[lines.length - 1];
            return lines.length > 0 && (!busy || (last?.kind === "confirm" && last.answer === undefined));
          },
        },
      },
      sound,
      (change) => setMoment((now) => ({ ...now, ...change })),
    );
    // For scripts/rehearse-films.mjs, which plays the site that is going to be published.
    if (import.meta.env.DEV || navigator.webdriver) Object.assign(window, { specrailsFilm: { director, line, pause, show: (t: number) => show(t) } });
    director.open();
    const query = (more: Record<string, string>) => new URLSearchParams({ lang: languageId, ...more }).toString();
    setSources({
      desktop: `/desktop-demo/demo.html?${query({ scene: film.scene, theme: "graphite" })}#${take.id}`,
      ...(withPhone ? { phone: `/companion-demo/index.html?${query({ theme: "dark" })}#${take.id}` } : {}),
    });

    const show = (t: number) => {
      second.current = t;
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, t / line.length)})`;
      if (counter.current) counter.current.textContent = `${mark(t)} / ${mark(line.length)}`;
    };
    const play = async () => {
      const loaded = () => gone || (opened.desktop && opened.phone);
      while (!loaded()) await clock.hurry(400, loaded);
      if (gone) return;
      // Its first screen settles before anybody looks at it.
      await clock.hurry(1200);
      if (take.from > 0) await director.jump(take.from);
      if (gone) return;
      show(take.from);
      setStatus("playing");
      let last = performance.now();
      const frame = (now: number) => {
        if (gone) return;
        request = requestAnimationFrame(frame);
        const ms = Math.min(100, now - last);
        last = now;
        if (statusNow.current !== "playing") return;
        const t = Math.min(line.length, second.current + ms / 1000);
        show(t);
        director.frame(t, ms);
        sound.settle(t, director.writing, ms, line.length - t);
        if (t >= line.length) setStatus("ended");
      };
      request = requestAnimationFrame(frame);
    };
    void play();
    return () => {
      gone = true;
      cancelAnimationFrame(request);
      window.removeEventListener("message", listen);
      if (host.specrailsDemoClock === clock) delete host.specrailsDemoClock;
      setSources({});
      clock.reset();
      sound.stop();
    };
    // `sheet.box` belongs to the showing: turning the phone starts it over where it was.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film, languageId, take, kind, ready]);

  useEffect(() => {
    const clock = (window as ClockHost).specrailsDemoClock;
    if (status === "playing") {
      clock?.hold(false);
      void sound.start(second.current).then((sounds) => setSilent(!sounds));
      return;
    }
    if (status === "paused") clock?.hold(true);
    sound.stop();
    if (status === "ended") onEnded?.();
    // The one who listens may change without the film ending again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, sound]);

  // A film nobody sees waits.
  useEffect(() => {
    const hidden = () => document.hidden && pause();
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [pause]);

  const keyed = useCallback(
    (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return false;
      const step = { ArrowLeft: -8, ArrowRight: 8 }[event.key];
      if (event.code === "Space") toggle();
      else if (event.key === "f" || event.key === "F") fullscreen();
      else if (event.key === "m" || event.key === "M") setMuted((now) => !now);
      else if (step) seek(Math.min(line.length - 1, second.current + step));
      else return false;
      return true;
    },
    [fullscreen, line, seek, toggle],
  );
  useEffect(() => sound.mute(muted), [muted, sound]);
  // The apps take the focus as they would from a person: the keys of the player still arrive.
  const guard = (stage: Stage) => {
    const win = frames[stage].current?.contentWindow;
    if (!win) return;
    // Nobody is at its keyboard: only a field shows that it has the focus.
    const style = win.document.createElement("style");
    style.textContent = ":focus-visible:not(input,textarea,[contenteditable]){outline-color:transparent!important;--tw-ring-color:transparent!important}";
    win.document.head?.append(style);
    win.addEventListener(
      "keydown",
      (event) => {
        if (!event.isTrusted) return;
        event.stopImmediatePropagation();
        if (event.key !== "Tab") event.preventDefault();
        keyedNow.current(event);
      },
      true,
    );
  };
  const keyedNow = useRef(keyed);
  keyedNow.current = keyed;

  const story = moment.phase === "story";
  const both = moment.view === "both";
  const shown = { transition: "opacity .7s, transform .9s cubic-bezier(.3,0,.15,1)" };
  const control = "flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

  return (
    <div
      ref={shell}
      role="group"
      aria-label={text.title}
      tabIndex={-1}
      onKeyDown={(event) => {
        // A button keeps its own space bar.
        if ((event.target as HTMLElement).closest("button") && event.code === "Space") return;
        if (keyed(event.nativeEvent)) event.preventDefault();
      }}
      data-film=""
      data-companion-theme="dark"
      data-status={status}
      className={cn("group/film relative overflow-hidden bg-film-page text-film-ink outline-none", className)}
    >
      <div
        className="absolute left-1/2 top-1/2 origin-top-left"
        style={{ width: sheet.width, height: sheet.height, transform: `scale(${scale}) translate(-50%, -50%)` }}
        aria-hidden="true"
      >
        {kind === "wide" && <div className="absolute bg-film-rule" style={{ left: 458, top: 118, width: 1, height: 844, opacity: story ? 1 : 0, ...shown }} />}

        {/* the window, and what the camera does with it */}
        <div
          className={cn("absolute overflow-hidden bg-app-bg", kind === "wide" && "rounded-[12px] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/10")}
          style={{ left: sheet.box.x, top: sheet.box.y, width: sheet.box.width, height: sheet.box.height, opacity: story ? 1 : 0, ...shown }}
        >
          <div ref={camera} className="absolute left-0 top-0 origin-top-left" style={{ width: APP.width, height: APP.height }}>
            {sources.desktop && (
              <iframe ref={frames.desktop} key={sources.desktop} src={sources.desktop} onLoad={() => guard("desktop")} sandbox={DEMO_SANDBOX} tabIndex={-1} title="Specrails Desktop" className="absolute inset-0 h-full w-full border-0" />
            )}
            <svg ref={marks} viewBox={`0 0 ${APP.width} ${APP.height}`} className="absolute inset-0 h-full w-full fill-none stroke-film-pencil stroke-[2.6] [stroke-linecap:round] [&_text]:fill-film-pencil [&_text]:stroke-none [&_text]:font-['Kalam','Klee_One',cursive] [&_text]:text-[21px]" />
            <div ref={cursors.desktop} className="absolute left-0 top-0 opacity-0 [&[data-down]>svg]:scale-[.86]" style={{ transform: `translate(${APP.width * 0.62}px, ${APP.height * 0.7}px)` }}>
              <svg viewBox="0 0 24 24" width="25" height="25" className="origin-top-left drop-shadow-[0_2px_3px_rgb(0_0_0/0.45)] transition-transform duration-75">
                <path d="M4.5 2.2v17.2l4.4-4.1 2.9 6.6 3-1.3-2.9-6.5h6z" fill="#111" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="absolute inset-0" />
          </div>
        </div>

        {/* the terminal of an agent outside the app */}
        {film.scene === "mcp" && (
          <div
            className="absolute origin-top-left"
            style={{
              ...(kind === "wide" ? { left: 512, top: 452, width: 520, height: 356, transform: `scale(1.38) translateY(${moment.view === "terminal" ? 0 : 40}px)` } : { left: 40, top: 380, width: 640, height: 340, transform: "scale(1.56)" }),
              opacity: story && moment.view === "terminal" ? 1 : 0,
              ...shown,
            }}
          >
            <AgentTerminal session={session} typed={typed} aimed={aimed} onPrompt={() => undefined} onAnswer={() => undefined} className="h-full shadow-2xl shadow-black/60" />
          </div>
        )}

        {/* the phone in front of the window */}
        {withPhone && (
          <div
            className="absolute origin-top-left rounded-[61px] bg-companion-bezel p-[9px] shadow-[0_40px_90px_-20px_rgb(0_0_0/0.85)] ring-1 ring-companion-bezel-edge"
            style={{ left: sheet.phone.x, top: sheet.phone.y, transform: `scale(${sheet.phone.scale}) translateY(${both ? 0 : 60}px)`, opacity: story && both ? 1 : 0, ...shown }}
          >
            <div className="relative overflow-hidden rounded-[52px] bg-companion-bg text-companion-fg" style={{ width: PHONE.width, height: PHONE.height }}>
              <div className="flex items-center px-[34px] pt-[6px] text-[17px] font-semibold tabular-nums" style={{ height: PHONE.status }}>
                {moment.time?.slice(11).replace(/^0/, "")}
                <span className="absolute left-1/2 top-[11px] h-[36px] w-[124px] -translate-x-1/2 rounded-full bg-companion-island" />
              </div>
              <div className="relative" style={{ height: PHONE.height - PHONE.status }}>
                {sources.phone && (
                  <iframe ref={frames.phone} key={sources.phone} src={sources.phone} onLoad={() => guard("phone")} sandbox={DEMO_SANDBOX} tabIndex={-1} title="Specrails Companion" className="absolute inset-0 h-full w-full border-0" />
                )}
                <div ref={cursors.phone} className="absolute left-0 top-0 opacity-0 [&[data-down]>span]:scale-75 [&[data-down]>span]:bg-white/50" style={{ transform: `translate(${PHONE.width / 2}px, ${PHONE.height * 0.7}px)` }}>
                  <span className="absolute -left-[21px] -top-[21px] block h-[42px] w-[42px] rounded-full bg-white/25 ring-2 ring-white/60 transition-[transform,background-color] duration-100" />
                </div>
                <div className="absolute inset-0" />
              </div>
              <span className="absolute bottom-[8px] left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-companion-fg" />
            </div>
          </div>
        )}

        {/* the margin: the hour, and the line */}
        {story && kind === "wide" && moment.time && <p className={cn("absolute left-[100px] top-[138px] text-[20px] text-film-soft", PLEX)}>{storyTime(languageId, moment.time)}</p>}
        {story && kind === "tall" && moment.time && <p className={cn("absolute left-[56px] top-[972px] text-[30px] text-film-soft", PLEX)}>{storyTime(languageId, moment.time)}</p>}
        {story && moment.say && (
          <p
            key={moment.say}
            className={cn("absolute text-balance animate-in fade-in duration-500", SERIF, kind === "wide" ? "bottom-[118px] left-[100px] w-[326px] text-[29px] leading-[38px]" : "left-[56px] top-[1030px] w-[968px] text-[50px] leading-[62px]")}
          >
            {text[moment.say]}
          </p>
        )}

        {moment.phase === "title" && (
          <div className={cn("absolute flex flex-col justify-center animate-in fade-in duration-700", SERIF, kind === "wide" ? "inset-y-0 left-[560px] w-[1000px]" : "inset-y-0 left-[80px] w-[900px]")}>
            <p className={cn("text-[22px] text-film-soft", PLEX)}>Specrails Learn · {ui.episode} {film.episode}</p>
            <p className={cn("mt-6 font-medium text-film-ink", kind === "wide" ? "text-[72px] leading-[80px]" : "text-[84px] leading-[92px]")}>{text.title}</p>
            <p className="mt-6 text-[34px] leading-[46px] text-film-soft">{text.about}</p>
          </div>
        )}
        {moment.phase === "close" && (
          <p className={cn("absolute whitespace-pre-line text-film-ink animate-in fade-in duration-700", SERIF, kind === "wide" ? "left-[560px] top-[430px] w-[1000px] text-[52px] leading-[70px]" : "left-[80px] top-[470px] w-[920px] text-[72px] leading-[92px]")}>{text.close}</p>
        )}
        {moment.phase === "end" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-14 bg-film-end animate-in fade-in duration-700">
            <SpecrailsLogo height={kind === "wide" ? 56 : 84} animated />
            <p className={cn("text-film-soft", PLEX, kind === "wide" ? "text-[20px]" : "text-[34px]")}>Specrails Learn · {ui.episode} {film.episode} · specrails.dev/learn</p>
          </div>
        )}
      </div>

      {/* A press anywhere on the picture stops it and lets it go on. */}
      <button type="button" onClick={toggle} tabIndex={-1} aria-hidden="true" className="absolute inset-0 cursor-default" />
      {/* What it says, for who does not see it. */}
      <p className="sr-only" aria-live="polite">
        {status === "loading" ? ui.loading : moment.phase === "close" ? text.close : moment.say ? text[moment.say] : text.about}
      </p>
      {status === "loading" && (
        <p className="absolute inset-x-0 bottom-5 text-center text-sm text-film-soft" aria-hidden="true">
          {ui.loading}
        </p>
      )}
      {silent && status === "playing" && !muted && (
        <button
          type="button"
          onClick={() => void sound.start(second.current).then((sounds) => setSilent(!sounds))}
          className="absolute bottom-20 right-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-film-rule bg-film-card px-4 text-sm text-film-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <VolumeX className="h-4 w-4" />
          {ui.soundOn}
        </button>
      )}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-10 transition-opacity duration-300 focus-within:opacity-100 group-hover/film:opacity-100",
          status === "paused" ? "opacity-100" : "opacity-0",
        )}
      >
        <button type="button" onClick={toggle} className={control} aria-label={status === "playing" ? ui.pause : ui.play}>
          {status === "playing" ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="h-5 w-5" fill="currentColor" />}
        </button>
        <button type="button" onClick={() => setMuted((now) => !now)} className={control} aria-label={ui.mute} aria-pressed={muted}>
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <button
          type="button"
          aria-label={ui.seek}
          className="relative mx-2 h-11 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            // The keyboard has the arrows; its press has no place.
            if (event.detail) seek(((event.clientX - box.left) / box.width) * line.length);
          }}
        >
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25">
            <span ref={bar as React.RefObject<HTMLSpanElement>} className="absolute inset-0 origin-left bg-white" style={{ transform: "scaleX(0)" }} />
          </span>
        </button>
        <span ref={counter} className={cn("text-xs tabular-nums text-white/80", PLEX)} />
        <button type="button" onClick={fullscreen} className={control} aria-label={ui.fullscreen}>
          <Maximize2 className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
