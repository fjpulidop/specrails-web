import { act, cleanup, render, screen, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { DEMO_COPY } from "@/lib/demo-copy";
import { PHONE_QUERY } from "@/hooks/usePhoneLayout";
import { hasScene } from "@/lib/demo-scenes";
import { LANDING_COPY } from "@/lib/landing-copy";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { VIDEOS_COPY } from "@/lib/videos-copy";

/* The scenes of Desktop 4.2.0, the last that did not say which ones it had. */
const BEFORE = ["intent", "idea", "day", "deliver", "rails", "launch", "plugins", "projects", "analytics", "mcp", "companion"];
const LABELS = Object.values(DEMO_COPY.en.tabs).map(({ label }) => label);
const { matchMedia } = window;

afterEach(async () => {
  await act(async () => cleanup());
  window.matchMedia = matchMedia;
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** A page of the site built with a demo that has these scenes. */
async function open(page: "Index" | "CloudPage" | "VideosPage", address: string, scenes: string[]) {
  vi.resetModules();
  vi.stubGlobal("__DESKTOP_SCENES__", scenes);
  const pages = { Index: () => import("@/pages/Index"), CloudPage: () => import("@/pages/CloudPage"), VideosPage: () => import("@/pages/VideosPage") };
  const [{ default: Page }, { I18nProvider }] = await Promise.all([pages[page]() as Promise<{ default: ComponentType }>, import("@/lib/i18n")]);
  const shown = render(
    <I18nProvider>
      <MemoryRouter initialEntries={[address]}>
        <Page />
      </MemoryRouter>
    </I18nProvider>,
  );
  await act(async () => void (await vi.dynamicImportSettled()));
  return shown;
}
/** The stage has a tab for each of these, in this order, and no other. */
function expectTabs(labels: string[]) {
  const tabs = screen.getAllByRole("tab");
  expect(tabs).toHaveLength(labels.length);
  tabs.forEach((tab, index) => expect(tab).toHaveAccessibleName(labels[index]));
}
const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));

describe("the scenes the demo of the site has", () => {
  it("knows them when it is built", () => {
    for (const scene of [...BEFORE, "cloud"]) expect(hasScene(scene)).toBe(true);
    expect(hasScene("another")).toBe(false);
  });

  it("offers Cloud on the stage and in the index when the demo has its scene", async () => {
    await open("Index", "/#demo-cloud", [...BEFORE, "cloud"]);
    expectTabs(LABELS);
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Cloud");
    expect(screen.getByRole("heading", { name: DEMO_COPY.en.tabs.cloud.title })).toBeVisible();
    expect(new URL((screen.getByTitle(/^Specrails Desktop/) as HTMLIFrameElement).src).searchParams.get("scene")).toBe("cloud");
    expect(hrefs()).toContain("/#demo-cloud");
  });

  it("does not offer it with a demo from before, whatever the address says, and still tells what Cloud is", async () => {
    await open("Index", "/#demo-cloud", BEFORE);
    expectTabs(LABELS.filter((label) => label !== "Cloud"));
    expect(screen.getByRole("tab", { selected: true })).toHaveTextContent("Intent");
    expect(hrefs()).not.toContain("/#demo-cloud");
    const row = screen.getByRole("heading", { name: `${PRODUCT_COPY.en.features[9].title} ${CLOUD_COPY.en.soon}` }).closest("li")!;
    expect(within(row).queryByRole("link", { name: LANDING_COPY.en.showMe })).toBeNull();
    expect(within(row).getByRole("link", { name: CLOUD_COPY.en.discover })).toHaveAttribute("href", "/cloud");
  });

  it("the page of Cloud is whole without it", async () => {
    const { container } = await open("CloudPage", "/cloud", BEFORE);
    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("figure")).toHaveTextContent(CLOUD_COPY.en.figure.caption);
    expect(screen.queryByText(DEMO_COPY.en.tabs.cloud.hint)).toBeNull();
    for (const title of [CLOUD_COPY.en.canTitle, CLOUD_COPY.en.howTitle, CLOUD_COPY.en.keptTitle, CLOUD_COPY.en.notTitle]) expect(screen.getByRole("heading", { level: 2, name: title })).toBeVisible();
  });

  it("leaves out the films it cannot play, and goes from one to the next without them", async () => {
    await open("VideosPage", "/learn?ep=1", BEFORE.filter((scene) => scene !== "idea"));
    const { videos, nextEpisode } = VIDEOS_COPY.en;
    expect(screen.queryByText(videos.ep2.title)).toBeNull();
    expect(screen.getByRole("button", { name: `${nextEpisode}: ${videos.ep3.title}` })).toBeVisible();
  });

  it("leaves out a film ahead of the app, although the demo from before has the scene it is played on", async () => {
    await open("VideosPage", "/learn?ep=2", BEFORE);
    const { videos, play } = VIDEOS_COPY.en;
    const films = screen.getAllByRole("button", { name: new RegExp(`^${play}: `) }).map((film) => film.getAttribute("aria-label"));
    expect(films).toEqual((["ep1", "ep3", "ep4", "ep5", "ep7"] as const).map((id) => `${play}: ${videos[id].title}`));
  });

  it("on a phone, leads only to the films there are", async () => {
    window.matchMedia = ((query: string) => ({ ...matchMedia(query), matches: query === PHONE_QUERY })) as typeof window.matchMedia;
    await open("Index", "/#demo-intent", BEFORE);
    const { videos } = VIDEOS_COPY.en;
    const films = within(screen.getByRole("group", { name: MOBILE_COPY.en.scenes })).getAllByRole("button");
    expect(films.map((film) => film.textContent)).toEqual([videos.ep3.title, videos.ep5.title]);
    expect(hrefs()).toContain("/#demo-rails");
    expect(hrefs()).not.toContain("/#demo-intent");
  });
});
