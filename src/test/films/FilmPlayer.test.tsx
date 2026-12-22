import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FilmPlayer } from "@/films/FilmPlayer";
import { FILM_UI } from "@/films/film-copy";
import { CLOSE_SECONDS, END_SECONDS, TITLE_SECONDS, type Film, type FilmTexts } from "@/films/script";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";

const words = { title: "A short one", about: "About it", close: "That was it", one: "The only line" };
const texts = Object.fromEntries(LANGUAGE_IDS.map((id) => [id, words])) as unknown as FilmTexts;
const film: Film = { id: "ep0", episode: 0, scene: "idea", from: "2026-12-10T09:00", beats: [{ say: "one", acts: [{ do: "show", view: "both" }] }] };
const LENGTH = TITLE_SECONDS + CLOSE_SECONDS + END_SECONDS + 2.7;
const ui = FILM_UI.en;

/** The page's frames, by hand. */
let frames: FrameRequestCallback[] = [];
let now = 0;
const run = (ms: number) =>
  act(async () => {
    for (let left = ms; left > 0; left -= 100) {
      now += 100;
      const due = frames;
      frames = [];
      due.forEach((frame) => frame(now));
      await Promise.resolve();
    }
  });

function show(onEnded = vi.fn()) {
  const view = render(
    <I18nProvider>
      <FilmPlayer film={film} texts={texts} onEnded={onEnded} />
    </I18nProvider>,
  );
  const frame = (title: string) => view.container.querySelector<HTMLIFrameElement>(`iframe[title="${title}"]`)!;
  const say = (title: string, type: string) => act(() => void window.dispatchEvent(new MessageEvent("message", { data: { type }, source: frame(title).contentWindow as Window })));
  return { ...view, onEnded, frame, say };
}

describe("FilmPlayer", () => {
  beforeEach(() => {
    frames = [];
    now = 1000;
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1280);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(720);
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function started() {
    const shown = show();
    await waitFor(() => expect(shown.frame("Specrails Desktop")).not.toBeNull());
    shown.say("Specrails Desktop", "specrails-demo:ready");
    shown.say("Specrails Companion", "specrails-demo:ready");
    await waitFor(() => expect(screen.getByRole("button", { name: ui.pause })).toBeVisible());
    return shown;
  }

  it("opens the two real apps in the visitor's language, with the clock of the film", async () => {
    const { frame, unmount } = await started();
    expect(frame("Specrails Desktop").getAttribute("src")).toMatch(/^\/desktop-demo\/demo\.html\?lang=en&scene=idea&theme=graphite#/);
    expect(frame("Specrails Companion").getAttribute("src")).toMatch(/^\/companion-demo\/index\.html\?lang=en&theme=dark#/);
    expect((window as { specrailsDemoClock?: unknown }).specrailsDemoClock).toBeDefined();
    unmount();
    expect((window as { specrailsDemoClock?: unknown }).specrailsDemoClock).toBeUndefined();
  });

  it("goes from its title to its closing line, and says that it ended", async () => {
    const { onEnded } = await started();
    expect(screen.getAllByText("A short one").length).toBeGreaterThan(0);
    await run((TITLE_SECONDS + 0.5) * 1000);
    expect(screen.getAllByText("The only line").length).toBeGreaterThan(0);
    expect(onEnded).not.toHaveBeenCalled();
    await run(LENGTH * 1000);
    expect(onEnded).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
  });

  it("stops where it is, by button, by key and when the page is not in sight", async () => {
    const { container } = await started();
    await run(1000);
    const time = () => container.textContent!.match(/0:\d\d \/ 0:\d\d/)?.[0];
    fireEvent.click(screen.getByRole("button", { name: ui.pause }));
    const stopped = time();
    await run(3000);
    expect(time()).toBe(stopped);
    fireEvent.click(screen.getByRole("button", { name: ui.play }));
    await run(2000);
    expect(time()).not.toBe(stopped);
    fireEvent.keyDown(screen.getByRole("group"), { code: "Space", key: " " });
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
    fireEvent.keyDown(screen.getByRole("group"), { code: "Space", key: " " });
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
  });

  it("goes back and forth by key and by its bar, and starts over once it has ended", async () => {
    const { container, frame, say } = await started();
    const status = () => container.querySelector("[data-film]")!.getAttribute("data-status");
    const again = async () => {
      expect(status()).toBe("loading");
      say("Specrails Desktop", "specrails-demo:ready");
      say("Specrails Companion", "specrails-demo:ready");
      await waitFor(() => expect(status()).toBe("playing"));
    };
    const time = () => Number(container.textContent!.match(/0:(\d\d) \/ 0:\d\d/)![1]);
    const first = frame("Specrails Desktop").src;
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowRight" });
    // A film is live: another moment is another showing of the apps.
    expect(frame("Specrails Desktop").src).not.toBe(first);
    await again();
    expect(time()).toBeGreaterThanOrEqual(7);
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowLeft" });
    await again();
    expect(time()).toBeLessThan(3);
    const bar = screen.getByRole("button", { name: ui.seek });
    bar.getBoundingClientRect = () => ({ left: 100, width: 200 }) as DOMRect;
    fireEvent.click(bar, { detail: 1, clientX: 200 });
    await again();
    expect(Math.abs(time() - LENGTH / 2)).toBeLessThan(1.5);
    // The press of a key on the bar has no place in it.
    fireEvent.click(bar, { detail: 0 });
    expect(status()).toBe("playing");
    await run(LENGTH * 1000);
    expect(status()).toBe("ended");
    fireEvent.click(screen.getByRole("button", { name: ui.play }));
    await again();
    expect(time()).toBeLessThan(3);
  });

  it("hands what each app says to the other, and only what comes from them", async () => {
    const { frame } = await started();
    const desktop = vi.spyOn(frame("Specrails Desktop").contentWindow!, "postMessage");
    const phone = vi.spyOn(frame("Specrails Companion").contentWindow!, "postMessage");
    const hello = { type: "specrails-demo:phone", frame: "{}" };
    const from = (source: Window | null, data: unknown) => act(() => void window.dispatchEvent(new MessageEvent("message", { data, source })));
    from(frame("Specrails Companion").contentWindow, hello);
    expect(desktop).toHaveBeenCalledWith(hello, window.location.origin);
    from(window, hello);
    from(frame("Specrails Desktop").contentWindow, "not one of ours");
    expect(phone).not.toHaveBeenCalled();
    from(frame("Specrails Desktop").contentWindow, hello);
    expect(phone).toHaveBeenCalledWith(hello, window.location.origin);
  });

  it("mutes, fills the screen, and leaves the browser's own shortcuts alone", async () => {
    const { container } = await started();
    const film = screen.getByRole("group");
    const full = vi.fn(() => Promise.resolve());
    film.requestFullscreen = full;
    const mute = screen.getByRole("button", { name: ui.mute });
    fireEvent.keyDown(film, { key: "m" });
    expect(mute).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(mute);
    expect(mute).toHaveAttribute("aria-pressed", "false");
    fireEvent.keyDown(film, { key: "f" });
    fireEvent.click(screen.getByRole("button", { name: ui.fullscreen }));
    expect(full).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(film, { key: "f", metaKey: true });
    fireEvent.keyDown(film, { key: "x" });
    expect(full).toHaveBeenCalledTimes(2);
    expect(container.querySelector("[data-film]")).toHaveAttribute("data-status", "playing");
    // A button keeps its own space bar.
    fireEvent.keyDown(mute, { key: " ", code: "Space" });
    expect(container.querySelector("[data-film]")).toHaveAttribute("data-status", "playing");
  });

  it("offers the sound when the browser holds it back", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValueOnce(new DOMException("", "NotAllowedError")).mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue(undefined);
    film.music = { src: "/score.m4a" } as Film["music"];
    try {
      await started();
      const offer = await screen.findByRole("button", { name: ui.soundOn });
      await act(async () => fireEvent.click(offer));
      expect(play).toHaveBeenCalledTimes(2);
      expect(screen.queryByRole("button", { name: ui.soundOn })).toBeNull();
    } finally {
      delete film.music;
    }
  });

  it("on a tall screen puts the line under the window", async () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(390);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(487);
    const { container } = await started();
    await run((TITLE_SECONDS + 0.5) * 1000);
    const sheet = container.querySelector<HTMLElement>("[data-film] > div")!;
    expect(sheet.style.width).toBe("1080px");
    expect(sheet).toHaveTextContent("The only line");
  });
});
