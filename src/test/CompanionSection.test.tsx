import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CompanionSection } from "@/components/CompanionSection";
import { MOMENT_WALKS } from "@/components/demos/phone-walk";
import { COMPANION_COPY } from "@/lib/companion-copy";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { companionScreen, MOMENT_SCREENS, MORE_SCREENS } from "@/lib/companion-screens";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

vi.mock("@/components/demos/phone-walk", async (original) => ({
  ...(await original<typeof import("@/components/demos/phone-walk")>()),
  walk: vi.fn(async () => true),
}));
const { walk } = await import("@/components/demos/phone-walk");

/** Tells the section that it is about to be seen. */
let comeNear: () => void;

beforeEach(() => {
  vi.mocked(walk).mockClear();
  comeNear = () => undefined;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(seen: IntersectionObserverCallback) {
        comeNear = () => act(() => seen([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver));
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const renderSection = (standalone = false) =>
  render(
    <MemoryRouter>
      <I18nProvider>
        <CompanionSection standalone={standalone} />
      </I18nProvider>
    </MemoryRouter>,
  );

const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));
const frame = (app: "Desktop" | "Companion") => screen.getByTitle(new RegExp(`^Specrails ${app}`)) as HTMLIFrameElement;
const say = (data: unknown, from: HTMLIFrameElement) => act(() => void window.dispatchEvent(new MessageEvent("message", { data, source: from.contentWindow })));
const texts = (value: unknown): string[] => (typeof value === "string" ? [value] : Object.values(value as object).flatMap(texts));

describe("Companion copy", () => {
  it("covers all 8 languages with complete, translated strings", () => {
    const english = texts(COMPANION_COPY.en);
    for (const id of LANGUAGE_IDS) {
      const copy = texts(COMPANION_COPY[id]);
      expect(copy).toHaveLength(english.length);
      for (const value of [...copy, ...texts(COMPANION_DEMO_COPY[id])]) expect(value.trim(), id).not.toBe("");
      if (id !== "en") expect(copy.filter((value) => english.includes(value) && value.length > 12), id).toEqual([]);
    }
  });

  it("has a walk and a line for each moment", () => {
    expect(MOMENT_WALKS).toHaveLength(COMPANION_COPY.en.moments.length);
    expect(COMPANION_COPY.en.tries).toHaveLength(COMPANION_COPY.en.moments.length);
  });

  it("stays honest about its two ways", () => {
    const [paired, cloud] = COMPANION_COPY.en.ways;
    for (const word of [/encrypted/i, /no account/i, /has to be on/i, /latest/i, /while the app is open/i]) expect(paired.short).toMatch(word);
    // The pitch speaks of merging, and through the cloud nobody can.
    for (const word of [/sign in/i, /with the app closed/i, /merging, pair the phone/i]) expect(cloud.short).toMatch(word);
    expect(paired.rows.join(" ")).toMatch(/private network such as Tailscale/);
    expect(cloud.rows.join(" ")).toMatch(/starting a mission, saying yes to an Intent or merging, use the computer or pair the phone/);
  });
});

describe("CompanionSection", () => {
  it("keeps the anchor, heading, copy and links", () => {
    const { container } = renderSection();
    expect(container.querySelector("section#companion")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: PRODUCT_COPY.en.companionTitle })).toBeInTheDocument();
    for (const text of [PRODUCT_COPY.en.companionBody, COMPANION_COPY.en.caption, COMPANION_COPY.en.discover]) expect(screen.getByText(text)).toBeInTheDocument();
    for (const { title, short } of COMPANION_COPY.en.ways) expect(screen.getByText(title).nextElementSibling).toHaveTextContent(short);
    for (const link of ["/companion-app/", "https://companion.specrails.dev", "/docs/integrations-mobile-companion", "/companion"]) expect(hrefs()).toContain(link);
    // The still screens and the two ways side by side live on /companion only.
    expect(screen.queryByText(COMPANION_COPY.en.screensTitle)).toBeNull();
    expect(screen.queryByText(COMPANION_COPY.en.waysTitle)).toBeNull();
  });

  it("shows the two apps themselves, and hands each one's frames to the other", () => {
    renderSection();
    // Two whole apps are not loaded for somebody who never scrolls this far.
    expect(screen.queryByTitle(/^Specrails/)).toBeNull();
    comeNear();
    const [desktop, phone] = [frame("Desktop"), frame("Companion")];
    expect(new URL(desktop.src).searchParams.get("scene")).toBe("companion");
    expect(new URL(phone.src).pathname).toBe("/companion-demo/index.html");
    const [toDesktop, toPhone] = [vi.spyOn(desktop.contentWindow!, "postMessage"), vi.spyOn(phone.contentWindow!, "postMessage")];
    const hello = { type: "specrails-demo:phone", frame: '{"type":"hello"}' };
    say(hello, phone);
    expect(toDesktop).toHaveBeenCalledWith(hello, window.location.origin);
    expect(toPhone).not.toHaveBeenCalled();
    say(hello, desktop);
    expect(toPhone).toHaveBeenCalledWith(hello, window.location.origin);
  });

  it("a moment walks the phone there once both apps are ready", async () => {
    renderSection();
    const moments = within(screen.getByRole("group", { name: COMPANION_COPY.en.demoTitle }));
    const chain = moments.getByRole("button", { name: new RegExp(COMPANION_COPY.en.moments[2].title) });
    expect(chain).toHaveTextContent(COMPANION_COPY.en.tries[2]);
    expect(chain).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(chain);
    expect(chain).toHaveAttribute("aria-pressed", "true");
    expect(chain).toHaveAttribute("aria-busy", "true");
    expect(walk).not.toHaveBeenCalled();
    say({ type: "specrails-demo:ready" }, frame("Companion"));
    expect(walk).not.toHaveBeenCalled();
    await act(async () => say({ type: "specrails-demo:ready" }, frame("Desktop")));
    expect(walk).toHaveBeenCalledWith(frame("Companion").contentWindow, MOMENT_WALKS[2], expect.anything());
    expect(chain).toHaveAttribute("aria-busy", "false");
  });

  it("another moment stops the walk to the one before", async () => {
    renderSection();
    comeNear();
    say({ type: "specrails-demo:ready" }, frame("Companion"));
    say({ type: "specrails-demo:ready" }, frame("Desktop"));
    const [first, second] = COMPANION_COPY.en.moments.map(({ title }) => screen.getByRole("button", { name: new RegExp(title) }));
    await act(async () => fireEvent.click(first));
    await act(async () => fireEvent.click(second));
    const [before, after] = vi.mocked(walk).mock.calls.map(([, , { signal }]) => signal);
    expect(before.aborted).toBe(true);
    expect(after.aborted).toBe(false);
  });

  it("leaves the phone to whoever touches it", async () => {
    vi.mocked(walk).mockReturnValueOnce(new Promise(() => undefined));
    renderSection();
    comeNear();
    const touches: EventListener[] = [];
    Object.defineProperty(frame("Companion").contentWindow, "addEventListener", { value: (_type: string, listener: EventListener) => touches.push(listener) });
    say({ type: "specrails-demo:ready" }, frame("Companion"));
    say({ type: "specrails-demo:ready" }, frame("Desktop"));
    const moment = screen.getByRole("button", { name: new RegExp(COMPANION_COPY.en.moments[0].title) });
    fireEvent.click(moment);
    const { signal } = vi.mocked(walk).mock.calls[0][2];
    const touch = (isTrusted: boolean) => act(() => touches.forEach((listener) => listener({ isTrusted } as Event)));
    // The walk presses it too, and that does not end it.
    touch(false);
    expect(signal.aborted).toBe(false);
    expect(moment).toHaveAttribute("aria-busy", "true");
    touch(true);
    expect(signal.aborted).toBe(true);
    expect(moment).toHaveAttribute("aria-busy", "false");
  });

  it("does not load the apps for somebody who has not scrolled, however near they are", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private seen: IntersectionObserverCallback, private options?: IntersectionObserverInit) {}
        /** Everything on this page starts 200 px under the window. */
        observe() {
          this.seen([{ isIntersecting: parseInt(this.options?.rootMargin ?? "0") >= 200 } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
        }
        unobserve() {}
        disconnect() {}
      },
    );
    renderSection();
    expect(screen.queryByTitle(/^Specrails/)).toBeNull();
    fireEvent.scroll(window);
    expect(frame("Desktop")).toBeInTheDocument();
    expect(frame("Companion")).toBeInTheDocument();
  });

  it("adds the app's screens to its own page, in the visitor's language", () => {
    window.localStorage.setItem("specrails-web:language", "es");
    renderSection(true);
    expect(screen.getByRole("heading", { level: 1, name: PRODUCT_COPY.es.companionTitle })).toBeInTheDocument();
    expect(hrefs()).not.toContain("/companion");
    expect(screen.getByText(COMPANION_COPY.es.waysTitle)).toBeInTheDocument();
    COMPANION_COPY.es.moments.forEach(({ alt }, index) => expect(screen.getByAltText(alt)).toHaveAttribute("src", companionScreen("es", MOMENT_SCREENS[index])));
    COMPANION_COPY.es.more.forEach(({ alt }, index) => expect(screen.getByAltText(alt)).toHaveAttribute("src", companionScreen("es", MORE_SCREENS[index])));
  });
});
