/*
 * The sound of a film: its score (a recorded felt piano) and, under it, what
 * the person touches: a soft keyboard, a trackpad, a pencil. The picture never
 * waits for it: with the sound blocked or off the film goes on.
 */
export type Noise = "key" | "space" | "click" | "tap" | "tick" | "pencil";

const SCORE = 0.42;
const DUCKED = 0.26;
/** Seconds it takes to go away at the end. */
const FADE = 3.5;

/*
 * What sounds, and whether it may: they outlive each film. Safari only lets sound begin in the press that asks
 * for it, and a film begins some seconds after that, once its apps are open; what was woken then goes on
 * sounding from film to film.
 */
const player: { score?: HTMLAudioElement; context?: AudioContext; muted: boolean } = { muted: false };

/** Called in the very press that asks for a film. */
export function wakeSound(): void {
  player.score ??= new Audio();
  void player.score.play().catch(() => undefined);
  player.score.pause();
  if (typeof AudioContext === "undefined") return;
  player.context ??= new AudioContext();
  void player.context.resume().catch(() => undefined);
}

export class FilmSound {
  private context?: AudioContext;
  private master?: GainNode;
  private noise?: AudioBuffer;
  private score?: HTMLAudioElement;
  private wanted = SCORE;

  constructor(private readonly src?: string) {}

  get muted(): boolean {
    return player.muted;
  }

  /** The score starts to come, while the apps open. */
  open(): void {
    if (!this.src) return;
    this.score = player.score ??= new Audio();
    this.score.src = this.src;
    this.score.preload = "auto";
    this.score.volume = SCORE;
    this.score.muted = this.muted;
  }

  /** The film goes on, from second `at`: true when the browser lets it sound. */
  async start(at: number): Promise<boolean> {
    if (!this.context && typeof AudioContext !== "undefined") {
      this.context = player.context ??= new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.context.destination);
      this.noise = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate);
      const samples = this.noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    void this.context?.resume().catch(() => undefined);
    if (!this.score) return true;
    if (Math.abs(this.score.currentTime - at) > 0.25) this.score.currentTime = at;
    if (at >= (this.score.duration || Infinity)) return true;
    try {
      await this.score.play();
      return true;
    } catch (error) {
      // Stopped before it had begun is not held back.
      return (error as DOMException).name === "AbortError";
    }
  }

  stop(): void {
    this.score?.pause();
    void this.context?.suspend().catch(() => undefined);
  }

  close(): void {
    this.stop();
    this.score?.removeAttribute("src");
    this.master?.disconnect();
    this.score = this.context = undefined;
  }

  mute(muted: boolean): void {
    player.muted = muted;
    if (this.score) this.score.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.9;
  }

  /** The score steps back while someone writes, and goes away with the last picture. Called on every frame. */
  settle(t: number, writing: boolean, ms: number, left = Infinity): void {
    if (!this.score) return;
    this.wanted = (writing ? DUCKED : SCORE) * Math.min(1, Math.max(0, left) / FADE);
    this.score.volume = Math.max(0, Math.min(1, this.score.volume + (this.wanted - this.score.volume) * Math.min(1, ms / 260)));
    if (!this.score.paused && Math.abs(this.score.currentTime - t) > 0.4) this.score.currentTime = t;
  }

  private hit(delay: number, type: BiquadFilterType, frequency: number, volume: number, seconds: number): void {
    const { context, master, noise } = this;
    if (!context || !master || !noise) return;
    const at = context.currentTime + delay;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noise;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = 1.3;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0003, at + 0.002 + seconds);
    source.connect(filter).connect(gain).connect(master);
    source.start(at, Math.random() * 0.5, seconds + 0.05);
  }

  private knock(delay: number, frequency: number, volume: number, seconds: number): void {
    const { context, master } = this;
    if (!context || !master) return;
    const at = context.currentTime + delay;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.setValueAtTime(frequency, at);
    tone.frequency.exponentialRampToValueAtTime(frequency * 0.55, at + seconds);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0003, at + seconds);
    tone.connect(gain).connect(master);
    tone.start(at);
    tone.stop(at + seconds + 0.02);
  }

  play(noise: Noise): void {
    if (this.muted) return;
    const chance = Math.random();
    switch (noise) {
      case "space":
        this.hit(0, "bandpass", 1150, 0.15, 0.06);
        this.knock(0, 140, 0.085, 0.07);
        break;
      case "key":
        // No two keys alike, and a quieter release.
        this.hit(0, "bandpass", 2000 + chance * 1400, 0.09 + 0.05 * chance, 0.032);
        this.knock(0, 200 + chance * 70, 0.05 + 0.03 * chance, 0.045);
        this.hit(0.075 + chance * 0.045, "bandpass", 2800 + chance * 1000, 0.035, 0.02);
        break;
      case "click":
        this.hit(0, "highpass", 2200, 0.11, 0.012);
        this.hit(0.085, "highpass", 2800, 0.05, 0.01);
        break;
      case "tap":
        this.knock(0, 260, 0.05, 0.03);
        this.hit(0, "lowpass", 900, 0.05, 0.02);
        break;
      case "tick":
        this.knock(0, 1318, 0.03, 0.25);
        this.knock(0.085, 1760, 0.022, 0.3);
        break;
      case "pencil":
        this.hit(0, "bandpass", 2600, 0.012, 0.6);
        break;
    }
  }
}
