import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import VideosPage from "@/pages/VideosPage";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { FEATURED_EPISODE, VIDEOS, VIDEOS_COPY } from "@/lib/videos-copy";

const en = VIDEOS_COPY.en;
const AVAILABLE = VIDEOS.filter((v) => v.src);
const LATEST = AVAILABLE[AVAILABLE.length - 1];

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await act(async () => {
    cleanup();
  });
});

function renderPage() {
  return render(
    <I18nProvider>
      <MemoryRouter initialEntries={["/learn"]}>
        <VideosPage />
      </MemoryRouter>
    </I18nProvider>,
  );
}

/* What an embedded player posts to the page when its episode ends. */
function postEnded(episode: number) {
  act(() => {
    window.dispatchEvent(
      new MessageEvent("message", {
        data: { type: "specrails:video-ended", episode },
        origin: window.location.origin,
      }),
    );
  });
}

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
    /* Adding a project is the first lesson after the overview. */
    expect(VIDEOS[1].id).toBe("ep1");
    expect(en.videos[VIDEOS[1].id].title).toBe("Add a project");
  });

  it("features Ep. 0 (the overview) without loading the player until asked", () => {
    const { container } = renderPage();
    expect(FEATURED_EPISODE).toBe(0);
    expect(screen.getByRole("heading", { level: 1, name: en.title })).toBeVisible();
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: en.videos.ep0.title })).toBeVisible();
  });

  it("loads the episode player in the site language when played, and closes it", () => {
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep1.title}` }));
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe).toHaveAttribute("src", "/videos/specrails-ep1.html?lang=en&embed=1");
    expect(iframe).toHaveAttribute("allowfullscreen");
    fireEvent.click(screen.getByRole("button", { name: en.close }));
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("plays another available episode when its card is clicked", () => {
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep0.html?lang=en&embed=1");
    expect(screen.getByRole("heading", { level: 2, name: en.videos.ep0.title })).toBeVisible();
  });

  it("puts the embedded player into fullscreen instead of linking to the standalone page", () => {
    const request = vi.fn(() => Promise.resolve());
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", { configurable: true, writable: true, value: request });
    const { container } = renderPage();
    expect(container.querySelector('a[href^="/videos/"]')).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en.fullscreen }));
    const iframe = container.querySelector("iframe");
    expect(iframe).toHaveAttribute("src", "/videos/specrails-ep0.html?lang=en&embed=1");
    expect(request).toHaveBeenCalledTimes(1);
    delete (HTMLElement.prototype as Partial<HTMLElement>).requestFullscreen;
  });

  it("offers the next episode when one ends and starts it after the countdown", () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    postEnded(0);
    const overlay = screen.getByRole("region", { name: en.upNext });
    expect(overlay).toBeVisible();
    expect(within(overlay).getByText(en.videos.ep1.title)).toBeVisible();
    const watchNext = within(overlay).getByRole("button", { name: en.watchNext });
    expect(watchNext).toHaveFocus();
    expect(within(overlay).getByRole("button", { name: en.replay })).toBeVisible();
    tick(5);
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep1.html?lang=en&embed=1");
    expect(screen.queryByRole("region", { name: en.upNext })).toBeNull();
  });

  it("cancels the autoplay countdown", () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    postEnded(0);
    fireEvent.click(screen.getByRole("button", { name: en.cancel }));
    tick(6);
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep0.html?lang=en&embed=1");
    expect(screen.getByRole("region", { name: en.upNext })).toBeVisible();
  });

  it("chains every episode to the next one", () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    for (const entry of AVAILABLE.slice(1)) {
      postEnded(entry.episode - 1);
      tick(5);
      expect(container.querySelector("iframe")).toHaveAttribute("src", `${entry.src}?lang=en&embed=1`);
    }
  });

  it("offers a replay and the episode list after the last episode, without autoplay", () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep9.title}` }));
    postEnded(LATEST.episode);
    const overlay = screen.getByRole("region", { name: en.upNext });
    expect(within(overlay).queryByRole("button", { name: en.watchNext })).toBeNull();
    expect(within(overlay).getByRole("button", { name: en.replay })).toHaveFocus();
    expect(within(overlay).getByRole("link", { name: en.allEpisodes })).toHaveAttribute("href", "#episodes");
    tick(6);
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep9.html?lang=en&embed=1");
  });

  it("ignores ended messages from other origins", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep9.title}` }));
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", { data: { type: "specrails:video-ended", episode: LATEST.episode }, origin: "https://example.com" }),
      );
    });
    expect(screen.queryByRole("region", { name: en.upNext })).toBeNull();
  });

  it("links to the previous and next available episodes", () => {
    const { container } = renderPage();
    /* The featured overview has no previous episode; on to Ep. 1, then back. */
    expect(screen.queryByRole("button", { name: new RegExp(`^${en.prevEpisode}:`) })).toBeNull();
    const next = screen.getByRole("button", { name: `${en.nextEpisode}: ${en.videos.ep1.title}` });
    fireEvent.click(next);
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep1.html?lang=en&embed=1");
    expect(screen.getByRole("button", { name: `${en.prevEpisode}: ${en.videos.ep0.title}` })).toBeVisible();
    expect(screen.getByRole("button", { name: `${en.nextEpisode}: ${en.videos.ep2.title}` })).toBeVisible();
  });

  it("lists every episode and marks only the unavailable ones as coming soon", () => {
    renderPage();
    for (const entry of VIDEOS) {
      expect(screen.getAllByRole("heading", { name: en.videos[entry.id].title }).length).toBeGreaterThan(0);
    }
    expect(screen.queryAllByText(en.comingSoon)).toHaveLength(VIDEOS.filter((v) => !v.src).length);
  });

  it("replays the episode that just ended", () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    const first = container.querySelector("iframe");
    postEnded(0);
    fireEvent.click(screen.getByRole("button", { name: en.replay }));
    expect(screen.queryByRole("region", { name: en.upNext })).toBeNull();
    const again = container.querySelector("iframe");
    expect(again).toHaveAttribute("src", "/videos/specrails-ep0.html?lang=en&embed=1");
    expect(again).not.toBe(first);
  });

  it("stops the countdown when the viewer interacts with the overlay", () => {
    vi.useFakeTimers();
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    postEnded(0);
    fireEvent.keyDown(screen.getByRole("region", { name: en.upNext }), { key: "Tab" });
    tick(6);
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep0.html?lang=en&embed=1");
    postEnded(0);
    fireEvent.pointerDown(screen.getByRole("region", { name: en.upNext }));
    tick(6);
    expect(container.querySelector("iframe")).toHaveAttribute("src", "/videos/specrails-ep0.html?lang=en&embed=1");
  });

  it("ignores an ended message from a different episode", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: `${en.play}: ${en.videos.ep0.title}` }));
    postEnded(4);
    expect(screen.queryByRole("region", { name: en.upNext })).toBeNull();
  });

  it("has complete copy for every site language", () => {
    for (const id of LANGUAGE_IDS) {
      const c = VIDEOS_COPY[id];
      expect(c.nav.length).toBeGreaterThan(0);
      for (const key of ["fullscreen", "upNext", "watchNext", "replay", "cancel", "allEpisodes", "prevEpisode", "nextEpisode", "moreEpisodes"] as const) {
        expect(c[key].length).toBeGreaterThan(0);
      }
      expect(c.startsIn).toContain("{n}");
      for (const entry of VIDEOS) expect(c.videos[entry.id].title.length).toBeGreaterThan(0);
    }
  });
});

it("keeps the transcript, poster number and playback time in step with the selected film", () => {
  const { container } = renderPage();
  for (const entry of VIDEOS) {
    const { title, summary, cues } = en.videos[entry.id];
    const button = screen.getByRole("button", { name: `${en.play}: ${title}` });
    expect((button.closest("li") ?? button)?.textContent).toContain(`EP.${String(entry.episode).padStart(2, "0")}`);
    fireEvent.click(button);
    fireEvent.click(screen.getByText(en.transcript));
    const transcript = container.querySelector("details")!;
    expect(transcript).toBeVisible();
    expect(transcript).toHaveTextContent(summary);
    const rows = within(transcript).getAllByRole("listitem");
    expect(rows).toHaveLength(cues.length + 3);
    cues.forEach((line, i) => {
      expect(rows[i + 1]).toHaveTextContent(line);
      expect(rows[i + 1]).toHaveTextContent("0:" + String(6 + 7 * i).padStart(2, "0"));
    });
    const end = Number(entry.duration!.split(":")[1]);
    expect(rows[0]).toHaveTextContent("0:00");
    expect(rows[rows.length - 2]).toHaveTextContent("0:" + (end - 12));
    expect(rows[rows.length - 2]).toHaveTextContent(summary);
    expect(rows[rows.length - 1]).toHaveTextContent("0:" + (end - 6));
    expect(rows[rows.length - 1]).toHaveTextContent(title);
    expect(entry.duration).toBe("0:" + (18 + cues.length * 7));
    expect(container.querySelector("iframe")).toHaveAttribute("src", `${entry.src}?lang=en&embed=1`);
  }
});
