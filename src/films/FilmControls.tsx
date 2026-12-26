import { forwardRef, useImperativeHandle, useRef, useState, type PointerEvent as Press } from "react";
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { FilmUi } from "@/films/film-copy";
import type { FilmText, Timeline } from "@/films/script";
import { cn } from "@/lib/utils";

const PLEX = "font-['IBM_Plex_Mono',ui-monospace,Menlo,monospace]";
/** The widest the note over the bar can be. */
const NOTE = 288;

const mark = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export interface FilmControlsHandle {
  /** The film is at second `t`: called on every frame. */
  paint: (t: number) => void;
}

interface FilmControlsProps {
  line: Timeline;
  text: FilmText;
  ui: FilmUi;
  /** It plays, or will as soon as it can. */
  going: boolean;
  muted: boolean;
  full: boolean;
  /** Under the picture and not over it. */
  apart: boolean;
  hidden: boolean;
  onToggle: () => void;
  onMute: () => void;
  onFull: () => void;
  onSeek: (t: number) => void;
  /** To the line before this one, or to the next. */
  onStep: (by: -1 | 1) => void;
}

/** The buttons of the player, and the bar that searches it. */
export const FilmControls = forwardRef<FilmControlsHandle, FilmControlsProps>(function FilmControls(
  { line, text, ui, going, muted, full, apart, hidden, onToggle, onMute, onFull, onSeek, onStep },
  ref,
) {
  const [second, setSecond] = useState(0);
  const length = Math.round(line.length);
  const [note, setNote] = useState<{ t: number; x: number }>();
  const strip = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const at = useRef(0);
  const dragging = useRef(false);

  const draw = (t: number) => {
    const share = Math.min(1, t / line.length);
    if (done.current) done.current.style.transform = `scaleX(${share})`;
    if (knob.current) knob.current.style.transform = `translateX(${share * 100}%)`;
    setSecond(Math.floor(t));
  };
  useImperativeHandle(ref, () => ({
    paint: (t) => {
      at.current = t;
      if (!dragging.current) draw(t);
    },
  }));

  const under = (event: Press) => {
    const { left, width } = bar.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (event.clientX - left) / width)) * line.length;
  };
  const point = (event: Press) => {
    const t = under(event);
    const box = strip.current!.getBoundingClientRect();
    const half = Math.min(NOTE, box.width - 16) / 2;
    setNote({ t, x: Math.min(Math.max(event.clientX - box.left, half + 8), box.width - half - 8) });
    if (dragging.current) draw(t);
  };
  const says = note && (note.t >= line.close ? text.close : note.t < line.beats[0].from ? text.title : text[line.beats.filter(({ from }) => from <= note.t).pop()?.say ?? ""]);

  const control = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";
  return (
    <div
      ref={strip}
      // Its shade is still the picture for whoever presses there.
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 px-3 transition-opacity duration-300",
        apart ? "pb-1 pt-1" : "bg-gradient-to-t from-black/80 to-transparent pb-2 pt-10",
        hidden && "opacity-0 has-[:focus-visible]:opacity-100",
      )}
    >
      <div className={cn("flex items-center gap-1", !hidden && "pointer-events-auto")}>
        <button type="button" onClick={onToggle} className={control} aria-label={going ? ui.pause : ui.play}>
          {going ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="h-5 w-5" fill="currentColor" />}
        </button>
        <button type="button" onClick={onMute} className={control} aria-label={ui.mute} aria-pressed={muted}>
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <div
          ref={bar}
          role="slider"
          tabIndex={0}
          aria-label={ui.seek}
          aria-valuemin={0}
          aria-valuemax={length}
          aria-valuenow={second}
          aria-valuetext={`${mark(second)} / ${mark(length)}`}
          className="group/bar relative mx-2 h-11 min-w-0 flex-1 cursor-pointer touch-none select-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          onPointerDown={(event) => {
            if (event.button) return;
            event.currentTarget.setPointerCapture?.(event.pointerId);
            dragging.current = true;
            point(event);
          }}
          onPointerMove={(event) => (dragging.current || event.pointerType === "mouse") && point(event)}
          onPointerUp={(event) => {
            if (!dragging.current) return;
            dragging.current = false;
            setNote(undefined);
            onSeek(under(event));
          }}
          onPointerCancel={() => {
            dragging.current = false;
            setNote(undefined);
            draw(at.current);
          }}
          onPointerLeave={() => !dragging.current && setNote(undefined)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            onStep(event.key === "ArrowUp" ? 1 : -1);
          }}
        >
          {/* The finger is on the bar and not on what is drawn in it: a browser may give up a touch when something else comes under it. */}
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25">
            <span ref={done} className="absolute inset-0 origin-left bg-white" style={{ transform: "scaleX(0)" }} />
          </span>
          {/* as wide as the bar, so that a share of its own width is a share of the film */}
          <span ref={knob} className="pointer-events-none absolute inset-0" style={{ transform: "translateX(0%)" }}>
            <span className={cn("absolute left-0 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-white transition-opacity group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100", apart ? "" : "opacity-0")} />
          </span>
        </div>
        <span className={cn("text-xs tabular-nums text-white/80", PLEX)}>
          {mark(second)} / {mark(length)}
        </span>
        <button type="button" onClick={onFull} className={control} aria-label={ui.fullscreen} aria-pressed={full}>
          {full ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
        </button>
      </div>
      {note && !hidden && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute bottom-14 w-max -translate-x-1/2 rounded-lg border border-film-rule bg-film-card px-3 py-2 text-center text-xs leading-relaxed text-film-soft"
          style={{ left: note.x, maxWidth: `min(${NOTE}px, 100% - 1rem)` }}
        >
          <span className={cn("block tabular-nums text-film-ink", PLEX)}>{mark(note.t)}</span>
          {says && <span className="line-clamp-2">{says}</span>}
        </p>
      )}
    </div>
  );
});
