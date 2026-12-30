import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Index from "@/pages/Index";
import { PHONE_QUERY } from "@/hooks/usePhoneLayout";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { PHONE_FILMS, PHONE_SCENES } from "@/lib/demo-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { LANDING_COPY } from "@/lib/landing-copy";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { VIDEOS_COPY } from "@/lib/videos-copy";

const original = window.matchMedia;
let phone = true;

beforeEach(() => {
  phone = true;
  window.matchMedia = ((query: string) => ({
    matches: query === PHONE_QUERY ? phone : query.includes("reduce"),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
});

afterEach(async () => {
  await act(async () => cleanup());
  window.matchMedia = original;
  vi.unstubAllGlobals();
});

const show = (entry = "/") =>
  render(
    <I18nProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Index />
      </MemoryRouter>
    </I18nProvider>,
  );

describe("the landing on a phone", () => {
  it("opens on Companion, and still says what Specrails is", () => {
    show();
    const m = MOBILE_COPY.en;
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(PRODUCT_COPY.en.title);
    expect(screen.getByText(m.lead)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: m.deskTitle })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /intent/i })).toBeNull();
    expect(screen.getByRole("link", { name: m.tryCompanion })).toHaveAttribute("href", "/companion-app/");
    expect(screen.getByRole("link", { name: `${COMPANION_COPY.en.signIn} ${CLOUD_COPY.en.soon}` })).toHaveAttribute("href", "https://companion.specrails.dev");
    for (const link of screen.getAllByRole("link", { name: CLOUD_COPY.en.discover })) expect(link).toHaveAttribute("href", "/cloud");
  });

  it("brings the apps only when asked, with Desktop out of sight and out of reach", () => {
    show();
    expect(document.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: MOBILE_COPY.en.openHere }));
    expect(screen.getByTitle(/^Specrails Companion/)).toBeInTheDocument();
    const desktop = document.querySelector('iframe[title^="Specrails Desktop"]')!;
    expect(desktop.closest("[inert]")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button", { name: MOBILE_COPY.en.openHere })).toBeNull();
  });

  it("a moment opens the app too", () => {
    show();
    const moment = screen.getByRole("button", { name: new RegExp(COMPANION_COPY.en.moments[1].title) });
    fireEvent.click(moment);
    expect(moment).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTitle(/^Specrails Companion/)).toBeInTheDocument();
  });

  it("shows Desktop in short films, and sends only to the scenes it has", () => {
    show("/#demo-rails");
    const films = within(screen.getByRole("group", { name: MOBILE_COPY.en.scenes })).getAllByRole("button");
    expect(films.map((film) => film.textContent)).toEqual(PHONE_FILMS.map(({ entry }) => VIDEOS_COPY.en.videos[entry.id].title));
    expect(films.map((film) => film.getAttribute("aria-pressed"))).toEqual(PHONE_FILMS.map(({ name }) => String(name === "rails")));
    const title = films[1].textContent!;
    expect(screen.getByRole("heading", { level: 3, name: title })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: `${VIDEOS_COPY.en.play}: ${title}` })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: MOBILE_COPY.en.allFilms })).toHaveAttribute("href", "/learn");
    const targets = screen.getAllByRole("link", { name: LANDING_COPY.en.showMe }).map((a) => a.getAttribute("href"));
    expect(targets.length).toBeGreaterThan(0);
    for (const href of targets) expect(PHONE_SCENES.map((id) => `/#demo-${id}`)).toContain(href);
  });

  it("lets the sound of a film begin in the press that asks for it", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    show();
    const [first] = within(screen.getByRole("group", { name: MOBILE_COPY.en.scenes })).getAllByRole("button");
    fireEvent.click(screen.getByRole("button", { name: `${VIDEOS_COPY.en.play}: ${first.textContent}` }));
    expect(play).toHaveBeenCalled();
    play.mockRestore();
  });

  it("copies the link where there is no share sheet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...window.navigator, language: "en", share: undefined, clipboard: { writeText } });
    show();
    await act(async () => fireEvent.click(screen.getAllByRole("button", { name: MOBILE_COPY.en.send })[0]));
    expect(writeText).toHaveBeenCalledWith("https://specrails.dev/");
    expect(screen.getByText(MOBILE_COPY.en.copied)).toBeInTheDocument();
  });

  it("uses the share sheet when there is one, and closing it is a choice", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const share = vi.fn().mockRejectedValueOnce(new DOMException("", "AbortError")).mockRejectedValueOnce(new Error("no share here"));
    vi.stubGlobal("navigator", { ...window.navigator, language: "en", share, clipboard: { writeText } });
    show();
    const send = screen.getAllByRole("button", { name: MOBILE_COPY.en.send })[0];
    await act(async () => fireEvent.click(send));
    expect(share).toHaveBeenCalledWith({ title: "Specrails", url: "https://specrails.dev/" });
    expect(writeText).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(send));
    expect(writeText).toHaveBeenCalledWith("https://specrails.dev/");
  });

  it("shows the address when it cannot be copied either", async () => {
    vi.stubGlobal("navigator", { ...window.navigator, language: "en", share: undefined, clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    show();
    await act(async () => fireEvent.click(screen.getAllByRole("button", { name: MOBILE_COPY.en.send })[0]));
    expect(screen.getByText("specrails.dev")).toBeInTheDocument();
  });

  it("keeps the desktop landing everywhere else", () => {
    phone = false;
    show();
    expect(screen.getByRole("tab", { name: /intent/i })).toBeInTheDocument();
    expect(screen.queryByText(MOBILE_COPY.en.lead)).toBeNull();
  });

  it("has its copy in every language", () => {
    for (const id of LANGUAGE_IDS) for (const value of Object.values(MOBILE_COPY[id])) expect(value).toBeTruthy();
  });
});
