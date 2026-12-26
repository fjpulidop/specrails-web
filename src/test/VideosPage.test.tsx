import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import VideosPage from "@/pages/VideosPage";
import { EPISODES } from "@/films/episodes";
import { FILM_UI } from "@/films/film-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { FEATURED_EPISODE, VIDEOS, VIDEOS_COPY } from "@/lib/videos-copy";

/* The film itself is tested in `films/`: here it is what the page puts on and hears from. */
const player = vi.hoisted(() => ({ ended: undefined as (() => void) | undefined, mounts: 0 }));
vi.mock("@/films/FilmPlayer", async () => {
  const { useEffect } = await import("react");
  return {
    FilmPlayer: ({ film, onEnded }: { film: { id: string }; onEnded: () => void }) => {
      player.ended = onEnded;
      useEffect(() => void player.mounts++, []);
      return <div data-testid="film">{film.id}</div>;
    },
  };
});

const en = VIDEOS_COPY.en;
const LATEST = VIDEOS[VIDEOS.length - 1];
const film = () => screen.queryByTestId("film")?.textContent ?? null;
/* The script of an episode is code that loads when it is asked for. */
const load = () => act(async () => void (await vi.dynamicImportSettled()));
const playEpisode = async (id: keyof typeof en.videos) => {
  fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos[id].title}` }));
  await load();
};

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await act(async () => {
    cleanup();
  });
});

function renderPage(address = "/learn") {
  return render(
    <I18nProvider>
      <MemoryRouter initialEntries={[address]}>
        <VideosPage />
      </MemoryRouter>
    </I18nProvider>,
  );
}

const end = () => act(() => player.ended?.());

/* Advance the autoplay countdown one second at a time so each re-render schedules the next tick. */
function tick(seconds: number) {
  for (let i = 0; i < seconds; i++) {
    act(() => {
      vi.advanceTimersByTime(1000);
    });
  }
}

describe("VideosPage", () => {
  it("lists the episodes in series order, numbered from 0 without gaps", () => {
    expect(VIDEOS.map((v) => v.episode)).toEqual(VIDEOS.map((_, i) => i));
    expect(VIDEOS.map((v) => v.id)).toEqual(Object.keys(EPISODES));
  });

  it("features Ep. 0 (the overview) without loading the player until asked", () => {
    renderPage();
    expect(FEATURED_EPISODE).toBe(0);
    expect(screen.getByRole("heading", { level: 1, name: en.title })).toBeVisible();
    expect(film()).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: en.videos.ep0.title })).toBeVisible();
    for (const entry of VIDEOS) expect(screen.getAllByRole("heading", { name: en.videos[entry.id].title }).length).toBeGreaterThan(0);
  });

  it("opens on the episode the address names", () => {
    renderPage("/learn?ep=5");
    expect(screen.getByRole("heading", { level: 2, name: en.videos.ep5.title })).toBeVisible();
    cleanup();
    renderPage("/learn?ep=77");
    expect(screen.getByRole("heading", { level: 2, name: en.videos.ep0.title })).toBeVisible();
  });

  it("plays the episode asked for, and closes it", async () => {
    renderPage();
    await playEpisode("ep1");
    expect(film()).toBe("ep1");
    expect(screen.getByRole("heading", { level: 2, name: en.videos.ep1.title })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: en.close }));
    expect(film()).toBeNull();
    // Whoever used the keyboard goes on from the poster of the same episode.
    expect(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep1.title}` })).toHaveFocus();
  });

  it("lets the sound begin in the press that asks for an episode", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    expect(play).toHaveBeenCalled();
  });

  it("says so when an episode does not come, with its poster still there to ask again", async () => {
    vi.spyOn(EPISODES, "ep2").mockRejectedValueOnce(new Error("no connection"));
    renderPage();
    await playEpisode("ep2");
    expect(film()).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(FILM_UI.en.failed);
    await playEpisode("ep2");
    expect(film()).toBe("ep2");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("puts the player into fullscreen", async () => {
    const request = vi.fn(() => Promise.resolve());
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", { configurable: true, writable: true, value: request });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: en.fullscreen }));
    await load();
    expect(film()).toBe("ep0");
    expect(request).toHaveBeenCalledTimes(1);
    delete (HTMLElement.prototype as Partial<HTMLElement>).requestFullscreen;
  });

  it("fills the window where the browser has no full screen to give, and closing it leaves the page as it was", async () => {
    renderPage();
    await playEpisode("ep0");
    fireEvent.click(screen.getByRole("button", { name: en.fullscreen }));
    const frame = document.querySelector("[data-film-frame]")!;
    expect(frame).toHaveClass("fixed");
    fireEvent.click(screen.getByRole("button", { name: en.close }));
    expect(document.querySelector(".fixed.z-\\[90\\]")).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("offers the next episode when one ends and starts it after the countdown", async () => {
    renderPage();
    await playEpisode("ep0");
    vi.useFakeTimers();
    end();
    const overlay = screen.getByRole("region", { name: en.upNext });
    expect(within(overlay).getByText(en.videos.ep1.title)).toBeVisible();
    expect(within(overlay).getByRole("button", { name: en.watchNext })).toHaveFocus();
    expect(within(overlay).getByRole("button", { name: en.replay })).toBeVisible();
    tick(5);
    vi.useRealTimers();
    await load();
    expect(film()).toBe("ep1");
    expect(screen.queryByRole("region", { name: en.upNext })).toBeNull();
  });

  it("takes the page to the player when somebody asks for an episode, and not when the next one comes by itself", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    renderPage();
    await playEpisode("ep3");
    expect(scroll).toHaveBeenCalledTimes(1);
    vi.useFakeTimers();
    end();
    tick(5);
    vi.useRealTimers();
    await load();
    expect(film()).toBe("ep4");
    expect(scroll).toHaveBeenCalledTimes(1);
  });

  it("does not go on by itself once the viewer cancels or touches what it offers", async () => {
    renderPage();
    await playEpisode("ep0");
    vi.useFakeTimers();
    end();
    fireEvent.click(screen.getByRole("button", { name: en.cancel }));
    tick(6);
    expect(film()).toBe("ep0");
    end();
    fireEvent.keyDown(screen.getByRole("region", { name: en.upNext }), { key: "Tab" });
    tick(6);
    expect(film()).toBe("ep0");
    end();
    fireEvent.pointerDown(screen.getByRole("region", { name: en.upNext }));
    tick(6);
    expect(film()).toBe("ep0");
  });

  it("offers a replay and the episode list after the last episode, without autoplay", async () => {
    renderPage();
    await playEpisode(LATEST.id);
    vi.useFakeTimers();
    end();
    const overlay = screen.getByRole("region", { name: en.upNext });
    expect(within(overlay).queryByRole("button", { name: en.watchNext })).toBeNull();
    expect(within(overlay).getByRole("button", { name: en.replay })).toHaveFocus();
    expect(within(overlay).getByRole("link", { name: en.allEpisodes })).toHaveAttribute("href", "#episodes");
    tick(6);
    expect(film()).toBe(LATEST.id);
  });

  it("links to the previous and next episodes", async () => {
    renderPage();
    /* The featured overview has no previous episode; on to Ep. 1, then back. */
    expect(screen.queryByRole("button", { name: new RegExp(`^${en.prevEpisode}:`) })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: `${en.nextEpisode}: ${en.videos.ep1.title}` }));
    await load();
    expect(film()).toBe("ep1");
    expect(screen.getByRole("button", { name: `${en.prevEpisode}: ${en.videos.ep0.title}` })).toBeVisible();
    expect(screen.getByRole("button", { name: `${en.nextEpisode}: ${en.videos.ep2.title}` })).toBeVisible();
  });

  it("replays the episode that just ended from its beginning", async () => {
    renderPage();
    await playEpisode("ep0");
    const before = player.mounts;
    end();
    fireEvent.click(screen.getByRole("button", { name: en.replay }));
    expect(screen.queryByRole("region", { name: en.upNext })).toBeNull();
    expect(film()).toBe("ep0");
    expect(player.mounts).toBe(before + 1);
  });

  it("has complete copy for every site language", () => {
    for (const id of LANGUAGE_IDS) {
      const c = VIDEOS_COPY[id];
      expect(Object.keys(c)).toEqual(Object.keys(en));
      for (const value of Object.values(c)) if (typeof value === "string") expect(value.length).toBeGreaterThan(0);
      expect(c.startsIn).toContain("{n}");
    }
  });
});
