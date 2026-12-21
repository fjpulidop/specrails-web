/*
 * The time the apps in a film live in. Both demo builds ask the page around
 * them for a clock before anything of theirs runs (`window.specrailsDemoClock`)
 * and take their timers, frames and dates from it. So a film can stop the app
 * in the middle of a sentence, let it catch up in a blink, or make it Friday.
 */
type Job = { id: number; at: number; every?: number; run: () => void };
type DemoWindow = Window & typeof globalThis;

const FRAME = 16;

export class StageClock {
  /** Milliseconds the apps have lived. */
  private now = 0;
  private story = Date.now();
  private jobs = new Map<number, Job>();
  private frames = new Map<number, FrameRequestCallback>();
  private windows = new Set<DemoWindow>();
  private ids = 1;
  private busy = false;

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
    const date = () => this.story + this.now;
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
  }

  /** The app was taken away: nothing of it runs any more. */
  reset(): void {
    this.now = 0;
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
   * Between one timer and the next the page breathes, so what they load and draw keeps up.
   */
  async hurry(ms: number, reached: () => boolean = () => false): Promise<boolean> {
    this.busy = true;
    try {
      const end = this.now + ms;
      while (this.now < end) {
        if (reached()) return true;
        const next = this.due(end);
        const until = Math.min(end, Math.max(next?.at ?? this.now + 50, this.now + FRAME));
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
