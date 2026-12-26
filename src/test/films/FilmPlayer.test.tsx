import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FilmPlayer } from "@/films/FilmPlayer";
import { StageClock } from "@/films/clock";
import { FILM_UI } from "@/films/film-copy";
import { CLOSE_SECONDS, END_SECONDS, TITLE_SECONDS, type Film, type FilmTexts } from "@/films/script";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import "./stage";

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
/** How big the player is on the page. */
let size = { width: 1280, height: 720 };
let resized: () => void = () => {};
const resize = (width: number, height: number) => {
  size = { width, height };
  act(() => resized());
};

function show(onEnded = vi.fn()) {
  const view = render(
    <I18nProvider>
      <FilmPlayer film={film} texts={texts} onEnded={onEnded} />
    </I18nProvider>,
  );
  const player = view.container.querySelector<HTMLElement>("[data-film]")!;
  const frame = (title: string) => view.container.querySelector<HTMLIFrameElement>(`iframe[title="${title}"]`)!;
  const say = (title: string, data: unknown) => act(() => void window.dispatchEvent(new MessageEvent("message", { data, source: frame(title).contentWindow as Window })));
  const drawn = () => ["Specrails Desktop", "Specrails Companion"].forEach((title) => say(title, { type: "specrails-demo:ready" }));
  /** The computer has answered the phone. */
  const linked = () => say("Specrails Desktop", { type: "specrails-demo:phone", frame: '{"type":"hello"}' });
  const ready = () => {
    drawn();
    linked();
  };
  const status = () => player.getAttribute("data-status");
  const becomes = (wanted: string) => waitFor(() => expect(status()).toBe(wanted));
  const clock = () => player.textContent!.match(/0:(\d\d) \/ 0:\d\d/)!;
  return { ...view, onEnded, player, frame, drawn, linked, ready, status, becomes, second: () => Number(clock()[1]) };
}

async function started() {
  const shown = show();
  expect(shown.status()).toBe("loading");
  shown.ready();
  await shown.becomes("playing");
  return shown;
}

const key = (name: string) => fireEvent.keyDown(screen.getByRole("group"), { key: name, code: name === " " ? "Space" : name });

describe("FilmPlayer", () => {
  beforeEach(() => {
    frames = [];
    now = 1000;
    size = { width: 1280, height: 720 };
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(changed: () => void) {
          resized = changed;
        }
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => size.width);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => size.height);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("opens the two real apps in the visitor's language, with the clock of the film", async () => {
    const { frame, unmount } = await started();
    expect(frame("Specrails Desktop").getAttribute("src")).toMatch(/^\/desktop-demo\/demo\.html\?lang=en&scene=idea&theme=graphite#/);
    expect(frame("Specrails Companion").getAttribute("src")).toMatch(/^\/companion-demo\/index\.html\?lang=en&theme=dark#/);
    expect((window as { specrailsDemoClock?: unknown }).specrailsDemoClock).toBeDefined();
    unmount();
    expect((window as { specrailsDemoClock?: unknown }).specrailsDemoClock).toBeUndefined();
  });

  it("goes from its title to its closing line, and says that it ended", async () => {
    const { container, onEnded } = await started();
    const said = () => container.querySelector("[aria-live]")!.textContent;
    expect(screen.getAllByText("A short one").length).toBeGreaterThan(0);
    expect(said()).toBe("About it");
    await run((TITLE_SECONDS + 0.5) * 1000);
    expect(screen.getAllByText("The only line").length).toBeGreaterThan(0);
    expect(said()).toBe("The only line");
    expect(onEnded).not.toHaveBeenCalled();
    await run(LENGTH * 1000);
    expect(onEnded).toHaveBeenCalledTimes(1);
    expect(said()).toBe("That was it");
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
  });

  it("stops where it is, by button, by key and when the page is not in sight", async () => {
    const { second } = await started();
    await run(1000);
    fireEvent.click(screen.getByRole("button", { name: ui.pause }));
    const stopped = second();
    await run(3000);
    expect(second()).toBe(stopped);
    fireEvent.click(screen.getByRole("button", { name: ui.play }));
    await run(2000);
    expect(second()).not.toBe(stopped);
    key(" ");
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
    key(" ");
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
  });

  it("leaves the page and its apps at rest while it is stopped, and once it has ended", async () => {
    const hold = vi.spyOn(StageClock.prototype, "hold");
    const { second, status, becomes } = await started();
    await run(1500);
    expect(frames).toHaveLength(1);
    expect(hold).toHaveBeenLastCalledWith(false);
    key(" ");
    await run(200);
    expect(frames).toHaveLength(0);
    expect(hold).toHaveBeenLastCalledWith(true);
    const stopped = second();
    key(" ");
    // However long it was stopped, it goes on from there.
    now += 60_000;
    await run(200);
    expect(second()).toBe(stopped);
    await run(2000);
    expect(second()).toBe(stopped + 2);
    key("End");
    await becomes("playing");
    await run((CLOSE_SECONDS + END_SECONDS + 1) * 1000);
    expect(status()).toBe("ended");
    expect(frames).toHaveLength(0);
    expect(hold).toHaveBeenLastCalledWith(true);
  });

  it("does not begin until the computer has answered the phone", async () => {
    const { drawn, linked, status, becomes } = show();
    drawn();
    await run(2000);
    expect(status()).toBe("loading");
    linked();
    await becomes("playing");
  });

  it("does not begin while nobody sees it", async () => {
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    const { ready, becomes } = show();
    ready();
    await becomes("paused");
    expect(screen.getByRole("button", { name: ui.play })).toBeVisible();
  });

  it("goes on to a later moment with the same apps, and opens them again for an earlier one", async () => {
    const { frame, ready, status, becomes, second } = await started();
    const first = frame("Specrails Desktop").src;
    key("ArrowRight");
    // The line of the moment asked for comes at once: the apps take a little longer.
    expect(status()).toBe("loading");
    expect(screen.getAllByText("The only line").length).toBeGreaterThan(0);
    await becomes("playing");
    expect(frame("Specrails Desktop").src).toBe(first);
    expect(second()).toBe(Math.floor(TITLE_SECONDS));
    key("ArrowLeft");
    await waitFor(() => expect(frame("Specrails Desktop").src).not.toBe(first));
    ready();
    await becomes("playing");
    expect(second()).toBe(0);
  });

  it("goes to a moment by its bar, which tells what is there", async () => {
    const { becomes, second, status } = await started();
    const bar = screen.getByRole("slider", { name: ui.seek });
    bar.getBoundingClientRect = () => ({ left: 100, width: 200 }) as DOMRect;
    expect(bar).toHaveAttribute("aria-valuemax", `${Math.round(LENGTH)}`);
    fireEvent.keyDown(bar, { key: "ArrowUp" });
    await becomes("playing");
    expect(second()).toBe(Math.floor(TITLE_SECONDS));
    fireEvent.pointerMove(bar, { clientX: 180, pointerType: "mouse" });
    expect(screen.getAllByText("The only line").length).toBeGreaterThan(0);
    // While it is dragged only the bar moves.
    fireEvent.pointerDown(bar, { clientX: 110 });
    fireEvent.pointerMove(bar, { clientX: 200 });
    expect(second()).toBe(Math.floor(LENGTH / 2));
    expect(status()).toBe("playing");
    fireEvent.pointerUp(bar, { clientX: 200 });
    expect(status()).toBe("loading");
    await becomes("playing");
    expect(second()).toBe(Math.floor(LENGTH / 2));
    expect(bar).toHaveAttribute("aria-valuenow", `${second()}`);
    // Let go outside, it stays where the film is.
    fireEvent.pointerDown(bar, { clientX: 290 });
    fireEvent.pointerCancel(bar);
    expect(second()).toBe(Math.floor(LENGTH / 2));
    expect(status()).toBe("playing");
  });

  it("stays stopped when it is taken to another moment", async () => {
    const { becomes, second } = await started();
    key(" ");
    key("End");
    await becomes("paused");
    expect(second()).toBe(Math.floor(LENGTH - CLOSE_SECONDS - END_SECONDS));
    await run(2000);
    expect(second()).toBe(Math.floor(LENGTH - CLOSE_SECONDS - END_SECONDS));
  });

  it("starts over once it has ended", async () => {
    const { frame, ready, becomes, status, second } = await started();
    const first = frame("Specrails Desktop").src;
    await run((LENGTH + 1) * 1000);
    expect(status()).toBe("ended");
    fireEvent.click(screen.getByRole("button", { name: ui.play }));
    await waitFor(() => expect(frame("Specrails Desktop").src).not.toBe(first));
    ready();
    await becomes("playing");
    expect(second()).toBe(0);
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
    const { player, status } = await started();
    const full = vi.fn(() => Promise.resolve());
    player.requestFullscreen = full;
    const mute = screen.getByRole("button", { name: ui.mute });
    key("m");
    expect(mute).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(mute);
    expect(mute).toHaveAttribute("aria-pressed", "false");
    key("f");
    fireEvent.click(screen.getByRole("button", { name: ui.fullscreen }));
    expect(full).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(player, { key: "f", metaKey: true });
    key("x");
    expect(full).toHaveBeenCalledTimes(2);
    expect(status()).toBe("playing");
    // A button keeps its own space bar.
    fireEvent.keyDown(mute, { key: " ", code: "Space" });
    expect(status()).toBe("playing");
  });

  it("fills the window where the browser has no full screen to give, until Escape", async () => {
    const { player } = await started();
    key("f");
    expect(player).toHaveClass("fixed");
    expect(document.documentElement.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(player).not.toHaveClass("fixed");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("keeps its keys when an app has the focus, and lets nobody type in it", async () => {
    const { frame, player } = await started();
    const app = frame("Specrails Desktop");
    app.contentDocument!.write("<p>The app</p>");
    const listen = vi.fn();
    app.contentWindow!.addEventListener = listen;
    fireEvent.load(app);
    // The simulated page listens to the keys as well, with options of its own: the player's is the one that says `true`.
    const typed = listen.mock.calls.find(([type, , capture]) => type === "keydown" && capture === true)![1] as (event: unknown) => void;
    const event = { key: "m", code: "KeyM", isTrusted: true, stopImmediatePropagation: vi.fn(), preventDefault: vi.fn() };
    act(() => typed(event));
    expect(screen.getByRole("button", { name: ui.mute })).toHaveAttribute("aria-pressed", "true");
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalled();
    // What the film itself presses goes to the app.
    const its = { ...event, isTrusted: false, stopImmediatePropagation: vi.fn() };
    act(() => typed(its));
    expect(its.stopImmediatePropagation).not.toHaveBeenCalled();
    act(() => typed(event));
    // Tab goes on from the player, whose buttons come next, and not through the app.
    screen.getByRole("button", { name: ui.mute }).focus();
    const tab = { ...event, key: "Tab", code: "Tab", preventDefault: vi.fn() };
    act(() => typed(tab));
    expect(tab.preventDefault).not.toHaveBeenCalled();
    expect(player).toHaveFocus();
  });

  it("shows the focus of an app only where one writes, as when somebody presses with a pointer", async () => {
    const { frame } = await started();
    const app = frame("Specrails Desktop");
    const page = app.contentDocument!;
    page.write('<button></button><input type="radio"><input type="checkbox"><input type="number"><input><textarea></textarea>');
    fireEvent.load(app);
    const [rule] = page.styleSheets[page.styleSheets.length - 1].cssRules;
    // Whom the rule is about. When a focus is visible is for each browser to say, and the simulated page has its own idea.
    const selectorText = (rule as CSSStyleRule).selectorText.replace(/:focus-visible/g, ":focus");
    const quiet = [...page.querySelectorAll<HTMLElement>("button, input, textarea")].filter((element) => {
      element.focus();
      return element.matches(selectorText);
    });
    expect(quiet.map((element) => element.getAttribute("type") ?? element.localName)).toEqual(["button", "radio", "checkbox"]);
  });

  it("is used with the pointer without taking the focus from the app", async () => {
    const { player } = await started();
    const before = document.createElement("button");
    document.body.append(before);
    before.focus();
    fireEvent.pointerDown(player);
    expect(player).toHaveFocus();
    expect(fireEvent.mouseDown(screen.getByRole("button", { name: ui.mute }))).toBe(false);
    before.remove();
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

  it("puts its buttons away with the pointer, and brings them back with it", async () => {
    const { player } = await started();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    fireEvent.pointerMove(player, { pointerType: "mouse" });
    act(() => void vi.advanceTimersByTime(3000));
    expect(player).toHaveAttribute("data-idle");
    fireEvent.pointerMove(player, { pointerType: "mouse" });
    expect(player).not.toHaveAttribute("data-idle");
    // Stopped, they stay.
    key(" ");
    act(() => void vi.advanceTimersByTime(3000));
    expect(player).not.toHaveAttribute("data-idle");
  });

  it("says so when the apps do not open, and tries again", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { frame, ready, status } = show();
    expect(screen.getAllByText(ui.loading).length).toBeGreaterThan(0);
    const first = frame("Specrails Desktop").src;
    const wait = (seconds: number) => {
      now += seconds * 1000;
      return act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    };
    // What is still coming has not failed.
    let files = 0;
    Object.assign(frame("Specrails Desktop").contentWindow!.performance, { getEntriesByType: () => Array(files) });
    await wait(30);
    files = 12;
    await wait(30);
    expect(screen.queryByText(ui.failed)).toBeNull();
    await wait(41);
    expect(screen.getAllByText(ui.failed).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: ui.again }));
    expect(screen.queryByText(ui.failed)).toBeNull();
    expect(frame("Specrails Desktop").src).not.toBe(first);
    ready();
    vi.useRealTimers();
    await waitFor(() => expect(status()).toBe("playing"));
  });

  it("keeps the terminal of an agent whole inside the window, also with a phone on its side", async () => {
    film.scene = "mcp";
    try {
      const { player, frame } = await started();
      const terminal = player.querySelector<HTMLElement>("section[aria-label='Claude Code']")!.parentElement!;
      const app = frame("Specrails Desktop").closest<HTMLElement>(".overflow-hidden")!;
      const px = (element: HTMLElement, side: "top" | "height") => parseFloat(element.style[side]);
      for (const [width, height] of [
        [1280, 720],
        [844, 390],
      ]) {
        resize(width, height);
        const scale = Number(/^scale\(([\d.]+)\)/.exec(terminal.style.transform)![1]);
        expect(px(terminal, "top") + px(terminal, "height") * scale).toBeLessThan(px(app, "top") + px(app, "height"));
      }
    } finally {
      film.scene = "idea";
    }
  });

  it("on a tall screen puts the line under the window, and turning it does not open the apps again", async () => {
    size = { width: 390, height: 540 };
    const { player, frame, status } = await started();
    await run((TITLE_SECONDS + 0.5) * 1000);
    const sheet = player.querySelector<HTMLElement>(":scope > div")!;
    expect(sheet.style.width).toBe("1080px");
    expect(sheet).toHaveTextContent("The only line");
    const app = frame("Specrails Desktop");
    resize(844, 390);
    expect(sheet.style.width).toBe("1600px");
    resize(1280, 720);
    expect(sheet.style.width).toBe("1920px");
    expect(frame("Specrails Desktop")).toBe(app);
    expect(status()).toBe("playing");
  });
});
