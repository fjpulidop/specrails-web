import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, VolumeX } from "lucide-react";
import { AgentTerminal, type AgentSession } from "@/components/demos/AgentTerminal";
import { DEMO_SANDBOX, type DemoMessage } from "@/components/demos/DesktopFrame";
import { SpecrailsLogo } from "@/components/SpecrailsLogo";
import { StageClock } from "@/films/clock";
import { APP, Director, momentAt, type Moment } from "@/films/director";
import { FilmControls, type FilmControlsHandle } from "@/films/FilmControls";
import { lendFocus } from "@/films/focus";
import type { StageWindow } from "@/films/hands";
import { FILM_UI } from "@/films/film-copy";
import { timeline, type Film, type FilmTexts, type Stage } from "@/films/script";
import { FilmSound } from "@/films/sound";
import { useFullscreen, type Fullscreen } from "@/hooks/useFullscreen";
import { useI18n, type LanguageId } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * A film of the Learn series. It is not a recording: the two apps run in it, in
 * the visitor's language, and a script moves the hand, the camera and the
 * pencil over them. The sheet has three shapes: wide, with the line in the
 * margin; low, for a phone on its side, where everything comes closer; and
 * tall, for whoever holds it upright, with the line under the window. Where
 * the phone does not fit whole, it goes up and down to what is used of it.
 */
const SHEETS = {
  wide: {
    width: 1920,
    height: 1080,
    box: { x: 490, y: 118, width: APP.width * 1.14, height: APP.height * 1.14 },
    phone: { x: 1401, y: 32, scale: 1.12, seen: 1016 },
    rule: 458,
    hour: "left-[100px] top-[138px] text-[20px]",
    line: "left-[100px] w-[326px] text-[29px] leading-[38px]",
    under: 118,
    title: "left-[560px] w-[1000px]",
    name: "text-[72px] leading-[80px]",
    close: "left-[560px] top-[430px] w-[1240px] text-[52px] leading-[70px]",
    end: { logo: 56, text: "text-[20px]" },
  },
  low: {
    width: 1600,
    height: 740,
    box: { x: 440, y: 12, width: APP.width * 0.966, height: APP.height * 0.966 },
    phone: { x: 1040, y: 26, scale: 1.26, seen: 714 },
    rule: 414,
    hour: "left-[40px] top-[28px] text-[24px]",
    line: "left-[40px] w-[350px] text-[32px] leading-[41px]",
    under: 20,
    title: "left-[440px] w-[1000px]",
    name: "text-[72px] leading-[80px]",
    close: "left-[440px] top-[290px] w-[1130px] text-[52px] leading-[70px]",
    end: { logo: 56, text: "text-[24px]" },
  },
  tall: {
    width: 1080,
    height: 1350,
    // As wide as the app without its sidebar.
    box: { x: 0, y: 0, width: 1080, height: 866 },
    phone: { x: 141, y: 40, scale: 1.9, seen: 826 },
    rule: undefined,
    hour: "left-[56px] top-[916px] text-[32px]",
    line: "left-[56px] top-[976px] w-[968px] text-[52px] leading-[66px]",
    under: undefined,
    title: "left-[80px] w-[900px]",
    name: "text-[84px] leading-[92px]",
    close: "left-[80px] top-[470px] w-[920px] text-[72px] leading-[92px]",
    end: { logo: 84, text: "text-[34px]" },
  },
} as const;
const PHONE = { width: 402, height: 874, status: 54, bezel: 9 };
/** Real pixels the buttons take when they are under the picture and not over it. */
const STRIP = 52;
/** Seconds without the pointer before the buttons go away. */
const IDLE = 2.5;
/** Seconds with nothing new from the network before it is said that the apps do not open. */
const PATIENCE = 40;
/** What the apps live per second while they are downloaded: their own pace. */
const REAL = 1;
const FONTS = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&family=Kalam:wght@400&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap";
const EMPTY: AgentSession = { project: "my-saas-app", lines: [], busy: false, suggestions: [] };
/** Japanese has its own: Chinese draws many of its signs in another way. And its lines break between phrases, where the browser can tell them. */
const SERIF = "font-['Newsreader',Georgia,'Songti_SC',serif] [&:lang(ja)]:font-['Newsreader',Georgia,'Hiragino_Mincho_ProN','Yu_Mincho',serif] [word-break:auto-phrase]";
const PLEX = "font-['IBM_Plex_Mono',ui-monospace,Menlo,monospace]";

type ClockHost = Window & { specrailsDemoClock?: StageClock };

function loadFonts(): void {
  if (document.querySelector(`link[href="${FONTS}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONTS;
  document.head.append(link);
}

/** How many files of an app have come: none, when what its address gave is not the app. */
function arrivals(win: Window | null): number {
  try {
    return win?.performance.getEntriesByType("resource").length ?? 0;
  } catch {
    return 0;
  }
}

const storyTime = (language: LanguageId, time: string) =>
  new Intl.DateTimeFormat(language, { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(`${time}:00`));

/** What it is doing. While it opens the apps, or takes them to another moment, it is loading. */
type Status = "loading" | "playing" | "paused" | "ended";

/** The apps as they are on now. */
interface Showing {
  /** Takes them to second `t`; false when it is behind them, and they have to be opened again. */
  go: (t: number) => boolean;
  /** Goes on frame by frame for as long as the film plays. Stopped, it asks the page for none. */
  roll: () => void;
}

export interface FilmPlayerProps {
  film: Film;
  texts: FilmTexts;
  onEnded?: () => void;
  /** Starts at this second. */
  at?: number;
  /** What fills the screen, when it is more than the film. */
  fullscreen?: Fullscreen;
  className?: string;
}

/** Plays as soon as it is on the page: put it there when the visitor presses play. */
export function FilmPlayer({ film, texts, onEnded, at = 0, fullscreen, className }: FilmPlayerProps) {
  const { languageId } = useI18n();
  const ui = FILM_UI[languageId];
  const text = texts[languageId];
  const line = useMemo(() => timeline(film, texts), [film, texts]);

  const shell = useRef<HTMLDivElement>(null);
  const alone = useFullscreen(shell);
  const full = fullscreen ?? alone;
  const [size, setSize] = useState({ width: 0, height: 0 });
  /** Each time the apps are opened. */
  const [take, setTake] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  /** Whether it plays once it can. */
  const [going, setGoing] = useState(true);
  /** The same, for what cannot wait for the next picture of the page. */
  const now = useRef({ status, going });
  const become = useCallback((next: Partial<{ status: Status; going: boolean }>) => {
    Object.assign(now.current, next);
    setStatus(now.current.status);
    setGoing(now.current.going);
  }, []);
  const [stuck, setStuck] = useState(false);
  const [silent, setSilent] = useState(false);
  const [idle, setIdle] = useState(false);
  const [moment, setMoment] = useState<Moment>(() => momentAt(film, line, at));
  const [session, setSession] = useState(EMPTY);
  const sessionNow = useRef(session);
  const [typed, setTyped] = useState("");
  const [aimed, setAimed] = useState<boolean>();

  const sound = useMemo(() => new FilmSound(film.music?.src), [film]);
  const [muted, setMuted] = useState(sound.muted);
  const camera = useRef<HTMLDivElement>(null);
  const marks = useRef<SVGSVGElement>(null);
  const phoneBody = useRef<HTMLDivElement>(null);
  const frames = { desktop: useRef<HTMLIFrameElement>(null), phone: useRef<HTMLIFrameElement>(null) };
  const cursors = { desktop: useRef<HTMLDivElement>(null), phone: useRef<HTMLDivElement>(null) };
  const controls = useRef<FilmControlsHandle>(null);
  const [sources, setSources] = useState<Partial<Record<Stage, string>>>({});
  /** Where the film is, or where it is being taken. */
  const second = useRef(at);
  const showing = useRef<Showing | null>(null);
  const director = useRef<Director | null>(null);
  const withPhone = useMemo(() => film.view === "both" || film.beats.some((beat) => beat.acts?.some((act) => act.do === "show" && act.view === "both")), [film]);

  const upright = size.width > 0 && size.width / size.height < 1.2;
  const kind = upright ? "tall" : size.height > 0 && size.height < 480 ? "low" : "wide";
  const sheet = SHEETS[kind];
  // Upright, the buttons go under the picture when there is room for them there.
  const apart = upright && size.height - size.width * (sheet.height / sheet.width) >= STRIP - 8;
  const height = size.height - (apart ? STRIP : 0);
  const scale = Math.min(size.width / sheet.width, height / sheet.height);
  const sheetNow = useRef<{ sheet: (typeof SHEETS)[keyof typeof SHEETS]; scale: number }>({ sheet, scale });
  sheetNow.current = { sheet, scale };

  useEffect(loadFonts, []);
  useEffect(() => {
    sound.open();
    return () => sound.close();
  }, [sound]);
  // Whoever pressed play goes on from here with the keyboard.
  useEffect(() => shell.current?.focus({ preventScroll: true }), []);
  useLayoutEffect(() => {
    const element = shell.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => director.current?.fit(), [kind, scale]);

  const show = useCallback((t: number) => {
    second.current = t;
    controls.current?.paint(t);
  }, []);
  const pause = useCallback(() => become({ going: false, ...(now.current.status === "playing" ? { status: "paused" } : {}) }), [become]);

  /* Another moment: its words come at once, and the apps get there as fast as they can live it. */
  const asked = useRef(0);
  const seek = useCallback(
    (to: number) => {
      const t = Math.min(Math.max(0, to), line.length - 1);
      become({ status: "loading" });
      show(t);
      setMoment(momentAt(film, line, t));
      window.clearTimeout(asked.current);
      // Who holds the key goes through several.
      asked.current = window.setTimeout(() => {
        if (!showing.current?.go(t)) setTake((count) => count + 1);
      }, 120);
    },
    [become, film, line, show],
  );
  useEffect(() => () => window.clearTimeout(asked.current), []);
  const toggle = useCallback(() => {
    const { status, going } = now.current;
    if (status === "ended") {
      become({ going: true });
      seek(0);
    } else if (going) pause();
    else become({ going: true, ...(status === "paused" ? { status: "playing" } : {}) });
  }, [become, pause, seek]);
  const stops = useMemo(() => [0, ...line.beats.filter(({ say }) => say).map(({ from }) => from), line.close], [line]);
  const step = useCallback(
    (by: -1 | 1) => {
      const t = second.current;
      // Shortly after a line begins, back is the one before it.
      const to = by > 0 ? stops.find((stop) => stop > t + 0.2) : [...stops].reverse().find((stop) => stop < t - 1.5);
      if (to !== undefined || by < 0) seek(to ?? 0);
    },
    [seek, stops],
  );

  /* One showing: the apps open with the clock of the film, live up to the second asked for, and it plays. */
  const measured = size.width > 0;
  useEffect(() => {
    if (!measured) return;
    const clock = new StageClock();
    const host = window as ClockHost;
    host.specrailsDemoClock = clock;
    let gone = false;
    let request = 0;
    sessionNow.current = EMPTY;
    setSession(EMPTY);
    setTyped("");
    setAimed(undefined);
    setStuck(false);

    const windowOf = (stage: Stage) => (gone ? null : ((frames[stage].current?.contentWindow as StageWindow | null) ?? null));
    const post = (stage: Stage, message: DemoMessage) => windowOf(stage)?.postMessage(message, window.location.origin);
    const opened = { desktop: false, phone: !withPhone, link: !withPhone };
    const listen = (event: MessageEvent) => {
      const from = (["desktop", "phone"] as const).find((stage) => event.source === windowOf(stage));
      const message = event.data as DemoMessage | null;
      if (!from || typeof message?.type !== "string") return;
      if (message.type === "specrails-demo:ready") opened[from] = true;
      if (message.type === "specrails-demo:phone") {
        post(from === "phone" ? "desktop" : "phone", message);
        // The computer only downloads what it answers a phone with once there is one.
        if (from === "desktop") opened.link = true;
      }
      if (message.type === "specrails-demo:session") {
        sessionNow.current = message.session as AgentSession;
        setSession(sessionNow.current);
        setAimed(undefined);
      }
    };
    window.addEventListener("message", listen);

    /** On its way to another moment: its picture is known already, and what the apps go through is not to be told. */
    let onItsWay = true;
    const played = new Director(
      film,
      text,
      line,
      clock,
      {
        camera: camera.current!,
        box: () => ({ width: sheetNow.current.sheet.box.width, height: sheetNow.current.sheet.box.height, scale: sheetNow.current.scale }),
        phone: () => {
          const { scale, seen } = sheetNow.current.sheet.phone;
          return { body: phoneBody.current, height: PHONE.height + 2 * PHONE.bezel, above: PHONE.bezel + PHONE.status, seen: seen / scale };
        },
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
      (change) => gone || onItsWay || setMoment((before) => ({ ...before, ...change })),
    );
    director.current = played;
    // For scripts/rehearse-films.mjs, which plays the site that is going to be published.
    if (import.meta.env.DEV || navigator.webdriver) Object.assign(window, { specrailsFilm: { director: played, line, pause, show } });
    played.open();
    const query = (more: Record<string, string>) => new URLSearchParams({ lang: languageId, ...more }).toString();
    setSources({
      desktop: `/desktop-demo/demo.html?${query({ scene: film.scene, theme: "graphite" })}#${take}`,
      ...(withPhone ? { phone: `/companion-demo/index.html?${query({ theme: "dark" })}#${take}` } : {}),
    });

    let target = second.current;
    let open = false;
    const arrive = async () => {
      onItsWay = true;
      // Another moment may be asked for on the way.
      while (!gone && played.second < target) await played.jump(target);
      if (gone) return;
      onItsWay = false;
      setMoment(momentAt(film, line, target));
      become({ status: now.current.going ? "playing" : "paused" });
    };
    let last: number | undefined;
    const frame = (at: number) => {
      const ms = Math.min(100, at - (last ?? at));
      const plays = !gone && now.current.status === "playing";
      last = plays ? at : undefined;
      request = plays ? requestAnimationFrame(frame) : 0;
      if (!plays) return;
      const t = Math.min(line.length, second.current + ms / 1000);
      show(t);
      played.frame(t, ms);
      sound.settle(t, played.writing, ms, line.length - t);
      if (t >= line.length) become({ status: "ended", going: false });
    };
    showing.current = {
      go: (t) => {
        if (open && t < Math.max(target, played.second)) return false;
        target = t;
        if (open && !onItsWay) void arrive();
        return true;
      },
      roll: () => {
        if (!request) request = requestAnimationFrame(frame);
      },
    };
    const play = async () => {
      const loaded = () => gone || Object.values(opened).every(Boolean);
      let come = 0;
      let since = performance.now();
      while (!loaded()) {
        await clock.hurry(400, loaded, REAL);
        const count = arrivals(windowOf("desktop")) + arrivals(windowOf("phone"));
        // The apps are some megabytes: what is still coming has not failed.
        if (count !== come) [come, since] = [count, performance.now()];
        if (!gone) setStuck(performance.now() - since > PATIENCE * 1000);
      }
      if (gone) return;
      setStuck(false);
      played.open();
      // Its first screen settles before anybody looks at it.
      await clock.hurry(1200);
      open = true;
      await arrive();
    };
    become({ status: "loading" });
    show(second.current);
    void play();
    return () => {
      gone = true;
      cancelAnimationFrame(request);
      window.removeEventListener("message", listen);
      if (host.specrailsDemoClock === clock) delete host.specrailsDemoClock;
      showing.current = director.current = null;
      setSources({});
      played.close();
      clock.reset();
      sound.stop();
    };
    // Turning the phone, or another size, changes nothing in the apps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film, languageId, take, measured]);

  useEffect(() => {
    const clock = (window as ClockHost).specrailsDemoClock;
    if (status === "playing") {
      clock?.hold(false);
      showing.current?.roll();
      void sound.start(second.current).then((sounds) => setSilent(!sounds));
      return;
    }
    if (status !== "loading") clock?.hold(true);
    sound.stop();
    if (status === "ended") onEnded?.();
    // The one who listens may change without the film ending again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, sound]);

  // A film nobody sees waits.
  useEffect(() => {
    const hidden = () => document.hidden && pause();
    hidden();
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [pause]);

  /* The buttons go away with the visitor's own pointer: there is one hand in the picture. */
  const rest = useRef(0);
  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setIdle(true), IDLE * 1000);
  }, []);
  useEffect(() => {
    if (status === "playing") wake();
  }, [status, wake]);
  useEffect(() => () => window.clearTimeout(rest.current), []);
  const away = idle && status === "playing";

  const { toggle: toggleFull } = full;
  const keyed = useCallback(
    (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return false;
      wake();
      if (event.code === "Space") toggle();
      else if (event.key === "f" || event.key === "F") toggleFull();
      else if (event.key === "m" || event.key === "M") setMuted((before) => !before);
      else if (event.key === "ArrowLeft") step(-1);
      else if (event.key === "ArrowRight") step(1);
      else if (event.key === "Home") seek(0);
      else if (event.key === "End") seek(line.close);
      else return false;
      return true;
    },
    [line, seek, step, toggle, toggleFull, wake],
  );
  useEffect(() => sound.mute(muted), [muted, sound]);
  // The apps take the focus as they would from a person: the keys of the player still arrive.
  const guard = (stage: Stage) => {
    const win = frames[stage].current?.contentWindow as StageWindow | null | undefined;
    if (!win) return;
    lendFocus(win);
    // Nobody is at its keyboard: only a field shows that it has the focus, and nobody corrects what is written in it.
    const style = win.document.createElement("style");
    style.textContent =
      ":focus-visible:not(input,textarea,[contenteditable]),[type=radio]:focus-visible,[type=checkbox]:focus-visible{outline-color:transparent!important;--tw-ring-color:transparent!important}";
    win.document.head?.append(style);
    win.document.documentElement.spellcheck = false;
    win.addEventListener(
      "keydown",
      (event) => {
        if (!event.isTrusted) return;
        event.stopImmediatePropagation();
        // On to the buttons of the player, and not through those of the app.
        if (event.key === "Tab") shell.current?.focus({ preventScroll: true });
        else event.preventDefault();
        if (event.key === "Escape") full.leave();
        keyedNow.current(event);
      },
      true,
    );
  };
  const keyedNow = useRef(keyed);
  keyedNow.current = keyed;

  const offer = "inline-flex min-h-11 items-center gap-2 rounded-full border border-film-rule bg-film-card px-4 text-sm text-film-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";
  const story = moment.phase === "story";
  const both = moment.view === "both";
  const shown = { transition: "opacity .7s, transform .9s cubic-bezier(.3,0,.15,1)" };
  const loading = status === "loading";
  /** What the apps go through on their way to a moment is not for anybody to see. */
  const veil = <div className={cn("pointer-events-none absolute inset-0 bg-app-bg", loading ? "opacity-100" : "opacity-0 transition-opacity duration-500")} />;

  return (
    <div
      ref={shell}
      role="group"
      aria-label={text.title}
      tabIndex={-1}
      onKeyDown={(event) => {
        // A button keeps its own space bar.
        if ((event.target as HTMLElement).closest("button") && event.code === "Space") return wake();
        if (!event.defaultPrevented && keyed(event.nativeEvent)) event.preventDefault();
      }}
      onPointerMove={wake}
      onPointerDown={() => {
        wake();
        if (!shell.current?.contains(document.activeElement)) shell.current?.focus({ preventScroll: true });
      }}
      // The app in the picture keeps the focus that the film gave it.
      onMouseDown={(event) => event.preventDefault()}
      data-film=""
      data-companion-theme="dark"
      data-status={status}
      data-idle={away || undefined}
      className={cn("relative overflow-hidden bg-film-page text-film-ink outline-none", className, !fullscreen && full.filling && "fixed inset-0 z-[90] h-auto w-auto")}
    >
      <div
        className="absolute left-1/2 origin-top-left"
        style={{ top: height / 2, width: sheet.width, height: sheet.height, transform: `scale(${scale}) translate(-50%, -50%)` }}
        aria-hidden="true"
      >
        {sheet.rule && <div className="absolute bg-film-rule" style={{ left: sheet.rule, top: sheet.box.y, width: 1, height: sheet.box.height, opacity: story ? 1 : 0, ...shown }} />}

        {/* the window, and what the camera does with it */}
        <div
          className={cn("absolute overflow-hidden bg-app-bg", !upright && "rounded-[12px] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/10")}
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
          </div>
          {veil}
        </div>

        {/* the terminal of an agent outside the app */}
        {film.scene === "mcp" && (
          <div
            className="absolute origin-top-left"
            style={{
              ...(upright
                ? { left: 40, top: 380, width: 640, height: 340, transform: "scale(1.56)" }
                : // As far from the bottom of the window as from its side: how tall the window is depends on the sheet.
                  { left: sheet.box.x + 22, top: sheet.box.y + 334, width: 520, height: (sheet.box.height - 334 - 22) / 1.38, transform: `scale(1.38) translateY(${moment.view === "terminal" ? 0 : 40}px)` }),
              opacity: story && moment.view === "terminal" && !loading ? 1 : 0,
              ...shown,
            }}
          >
            <AgentTerminal session={session} typed={typed} aimed={aimed} onPrompt={() => undefined} onAnswer={() => undefined} className="h-full shadow-2xl shadow-black/60" />
          </div>
        )}

        {/* the phone in front of the window */}
        {withPhone && (
          <div
            className={cn("absolute", kind !== "wide" && "overflow-hidden")}
            style={{ left: sheet.phone.x - 40, top: sheet.phone.y, width: (PHONE.width + 2 * PHONE.bezel) * sheet.phone.scale + 80, height: sheet.phone.seen, opacity: story && both ? 1 : 0, transform: `translateY(${both ? 0 : 60}px)`, ...shown }}
          >
            <div className="absolute left-[40px] top-0 origin-top-left" style={{ transform: `scale(${sheet.phone.scale})` }}>
              <div ref={phoneBody} className="rounded-[61px] bg-companion-bezel p-[9px] shadow-[0_40px_90px_-20px_rgb(0_0_0/0.85)] ring-1 ring-companion-bezel-edge">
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
                    {veil}
                  </div>
                  <span className="absolute bottom-[8px] left-1/2 h-[5px] w-[139px] -translate-x-1/2 rounded-full bg-companion-fg" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* the margin: the hour, and the line */}
        {story && moment.time && <p className={cn("absolute text-film-soft", PLEX, sheet.hour)}>{storyTime(languageId, moment.time)}</p>}
        {story && moment.say && (
          <p
            key={moment.say}
            className={cn("absolute text-balance animate-in fade-in duration-500", SERIF, sheet.line)}
            // Over the buttons, which are always as big as a finger.
            style={sheet.under === undefined ? undefined : { bottom: Math.max(sheet.under, (STRIP + 8) / scale) }}
          >
            {text[moment.say]}
          </p>
        )}

        {moment.phase === "title" && (
          <div className={cn("absolute inset-y-0 flex flex-col justify-center animate-in fade-in duration-700", SERIF, sheet.title)}>
            <p className={cn("text-[22px] text-film-soft", PLEX)}>Specrails Learn · {ui.episode} {film.episode}</p>
            <p className={cn("mt-6 font-medium text-film-ink", sheet.name)}>{text.title}</p>
            <p className="mt-6 text-balance text-[34px] leading-[46px] text-film-soft">{text.about}</p>
          </div>
        )}
        {moment.phase === "close" && <p className={cn("absolute whitespace-pre-line text-balance text-film-ink animate-in fade-in duration-700", SERIF, sheet.close)}>{text.close}</p>}
        {moment.phase === "end" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-14 bg-film-end animate-in fade-in duration-700">
            <SpecrailsLogo height={sheet.end.logo} animated />
            <p className={cn("text-film-soft", PLEX, sheet.end.text)}>Specrails Learn · {ui.episode} {film.episode} · specrails.dev/learn</p>
          </div>
        )}
      </div>

      {/* A press anywhere on the picture stops it and lets it go on. */}
      <button type="button" onClick={toggle} onDoubleClick={toggleFull} tabIndex={-1} aria-hidden="true" className={cn("absolute inset-0", away ? "cursor-none" : "cursor-default")} />
      {/* What it says, for who does not see it. */}
      <p className="sr-only" aria-live="polite">
        {loading ? (stuck ? ui.failed : ui.loading) : moment.phase === "title" ? text.about : story ? moment.say && text[moment.say] : text.close}
      </p>
      {loading && (
        <div
          className="pointer-events-none absolute flex -translate-x-1/2 flex-col items-center gap-3 px-6 text-center text-sm text-film-soft"
          // Under the title, or in the middle of the window.
          style={story ? { left: size.width / 2 + (sheet.box.x + (sheet.box.width - sheet.width) / 2) * scale, top: height / 2 } : { left: "50%", bottom: STRIP + 12 }}
        >
          {stuck ? (
            <>
              <p aria-hidden="true">{ui.failed}</p>
              <button type="button" onClick={() => setTake((count) => count + 1)} className={cn(offer, "pointer-events-auto")}>
                <RotateCcw className="h-4 w-4" />
                {ui.again}
              </button>
            </>
          ) : (
            <>
              <span className="relative block h-[3px] w-16 overflow-hidden rounded-full bg-film-rule">
                <span className="absolute inset-y-0 left-0 w-1/2 animate-[film-wait_1.1s_ease-in-out_infinite_alternate] rounded-full bg-film-soft motion-reduce:animate-none" />
              </span>
              {!story && <p aria-hidden="true">{ui.loading}</p>}
            </>
          )}
        </div>
      )}
      {silent && status === "playing" && !muted && (
        <button
          type="button"
          onClick={() => void sound.start(second.current).then((sounds) => setSilent(!sounds))}
          className={cn(offer, "absolute bottom-20 right-4")}
        >
          <VolumeX className="h-4 w-4" />
          {ui.soundOn}
        </button>
      )}
      <FilmControls
        ref={controls}
        line={line}
        text={text}
        ui={ui}
        going={going}
        muted={muted}
        full={full.on}
        apart={apart}
        hidden={away && !apart}
        onToggle={toggle}
        onMute={() => setMuted((before) => !before)}
        onFull={toggleFull}
        onSeek={seek}
        onStep={step}
      />
    </div>
  );
}
