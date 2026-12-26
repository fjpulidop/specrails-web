/*
 * The time the apps in a film live in. Both demo builds ask the page around
 * them for a clock before anything of theirs runs (`window.specrailsDemoClock`)
 * and take their timers, frames and dates from it. So a film can stop the app
 * in the middle of a sentence, let it catch up in a blink, or make it Friday.
 */
type Job = { id: number; at: number; every?: number; run: () => void };
type DemoWindow = Window & typeof globalThis;

const FRAME = 16;
/** The apps live no more than this at once: what one has asked the other has to arrive before the one who asked gives up on it. */
const STEP = 50;
/** How long a transition of the apps takes, more or less. */
const CATCH_UP = 200;

export class StageClock {
  /** Milliseconds the apps have lived. */
  private now = 0;
  private story = Date.now();
  private jobs = new Map<number, Job>();
  private frames = new Map<number, FrameRequestCallback>();
  private windows = new Set<DemoWindow>();
  private ids = 1;
  private busy = false;
  private caughtUp = 0;

  /** The date and time the apps show, from here on. */
  setStory(date: Date): void {
    this.story = date.getTime() - this.now;
  }

  /** Called by a demo build, before its own code. */
  install(target: Window): void {
    const win = target as DemoWindow;
    this.windows.add(win);
    const add = (run: TimerHandler, delay: number, args: unknown[], repeat: boolean) => {
      const id = this.ids++;
      const wait = Math.max(repeat ? 4 : 0, Number(delay) || 0);
      this.jobs.set(id, { id, at: this.now + wait, ...(repeat ? { every: wait } : {}), run: () => (run as (...a: unknown[]) => void)(...args) });
      return id;
    };
    const drop = (id?: number) => void this.jobs.delete(Number(id));
    const elapsed = () => this.now;
    const date = () => Math.floor(this.story + this.now);
    const RealDate = win.Date;
    class StoryDate extends RealDate {
      constructor(...args: unknown[]) {
        super(...((args.length ? args : [date()]) as [number]));
      }
      static now = date;
    }
    Object.assign(win, {
      Date: StoryDate,
      setTimeout: (run: TimerHandler, delay = 0, ...args: unknown[]) => add(run, delay, args, false),
      setInterval: (run: TimerHandler, delay = 0, ...args: unknown[]) => add(run, delay, args, true),
      clearTimeout: drop,
      clearInterval: drop,
      requestAnimationFrame: (run: FrameRequestCallback) => {
        const id = this.ids++;
        this.frames.set(id, run);
        return id;
      },
      cancelAnimationFrame: (id: number) => void this.frames.delete(id),
    });
    win.performance.now = elapsed;
    // An animation the app starts at a moment of its own time starts at that moment of the page's.
    const started = win.Animation && Object.getOwnPropertyDescriptor(win.Animation.prototype, "startTime");
    if (started?.set)
      Object.defineProperty(win.Animation.prototype, "startTime", {
        ...started,
        set(this: Animation, at: number | null) {
          started.set!.call(this, at === null ? null : Number(win.document.timeline.currentTime ?? 0) - (elapsed() - at));
        },
      });
  }

  /** The app was taken away: nothing of it runs any more. */
  reset(): void {
    this.now = this.caughtUp = 0;
    this.jobs.clear();
    this.frames.clear();
    this.windows.clear();
  }

  /** CSS keeps its own time: it stops and goes on with the film. */
  hold(still: boolean): void {
    for (const win of this.windows) {
      for (const animation of win.document?.getAnimations?.() ?? []) {
        if (still && animation.playState === "running") animation.pause();
        else if (!still && animation.playState === "paused") animation.play();
      }
    }
  }

  /**
   * What CSS had begun and would have ended by now, when the film goes faster than CSS does.
   * The apps hear that it ended in the next frame of the page, so there is one for them.
   */
  private async catchUp(): Promise<void> {
    this.caughtUp = this.now;
    let ended = false;
    for (const win of this.windows)
      for (const animation of win.document?.getAnimations?.() ?? [])
        if (Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)))
          this.attempt(() => {
            animation.finish();
            ended = true;
          });
    if (ended) await pageFrame();
  }

  /**
   * The page has drawn the apps as they are now. Only then do they hear how big each thing is, and a panel folds
   * what does not fit: an app that hurries can live seconds between one frame and the next.
   */
  async drawn(): Promise<void> {
    for (let frames = 0; frames < 2; frames++) await new Promise<void>((resolve) => void window.requestAnimationFrame(() => resolve()));
  }

  private due(until: number): Job | undefined {
    let next: Job | undefined;
    for (const job of this.jobs.values()) if (job.at <= until && (!next || job.at < next.at || (job.at === next.at && job.id < next.id))) next = job;
    return next;
  }

  private attempt(run: () => void): void {
    try {
      run();
    } catch (error) {
      console.error("[film]", error);
    }
  }

  private runDue(until: number): void {
    for (let count = 0; count < 500; count++) {
      const job = this.due(until);
      if (!job) return;
      this.now = Math.max(this.now, job.at);
      if (job.every === undefined) this.jobs.delete(job.id);
      else job.at = this.now + job.every;
      this.attempt(job.run);
    }
  }

  private frame(): void {
    const frames = [...this.frames.values()];
    this.frames.clear();
    for (const run of frames) this.attempt(() => run(this.now));
  }

  /** One frame of the film: the apps live `ms` more. */
  tick(ms: number): void {
    if (this.busy) return;
    const until = this.now + ms;
    this.runDue(until);
    this.now = until;
    this.frame();
  }

  /**
   * The apps live up to `ms` in as little time as they need, or until `reached`.
   * Between one timer and the next the page breathes, so what they draw keeps up. What they download does
   * not hurry: with a `pace`, they live at most that many seconds in each real one, and it has time to come.
   */
  async hurry(ms: number, reached: () => boolean = () => false, pace = Infinity): Promise<boolean> {
    this.busy = true;
    try {
      const from = this.now;
      const end = from + ms;
      const started = performance.now();
      while (this.now < end) {
        if (reached()) return true;
        if (this.now - from > (performance.now() - started) * pace) {
          await pageFrame();
          continue;
        }
        if (this.now - this.caughtUp >= CATCH_UP) await this.catchUp();
        const next = this.due(this.now + STEP);
        const until = Math.min(end, Math.max(next?.at ?? this.now + STEP, this.now + FRAME));
        this.runDue(until);
        this.now = until;
        this.frame();
        await breathe();
      }
      return reached();
    } finally {
      this.busy = false;
    }
  }
}

const channel = typeof MessageChannel === "undefined" ? undefined : new MessageChannel();
const waiting: Array<() => void> = [];
if (channel) channel.port1.onmessage = () => waiting.shift()?.();
/** A turn of the page's own loop, without the four milliseconds a timer costs. */
const breathe = () =>
  new Promise<void>((resolve) => {
    if (!channel) return void window.setTimeout(resolve, 0);
    waiting.push(resolve);
    channel.port2.postMessage(0);
  });
/** The next frame of the page itself; a page that is not in sight has none. */
const pageFrame = () =>
  new Promise<void>((resolve) => {
    const late = window.setTimeout(resolve, 60);
    window.requestAnimationFrame(() => {
      window.clearTimeout(late);
      resolve();
    });
  });
