import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Index from "@/pages/Index";
import { PHONE_QUERY } from "@/hooks/usePhoneLayout";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";
import { MOBILE_COPY } from "@/lib/mobile-copy";
import { PRODUCT_COPY } from "@/lib/product-copy";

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
    expect(screen.getByText(m.lead)).toHaveTextContent(/Earlier version.*read-only/);
    expect(screen.getByText(PRODUCT_COPY.en.companionBody)).toBeVisible();
    expect(screen.getByText(PRODUCT_COPY.en.companionBody)).toHaveTextContent(/1.0.1\+5.*4.0.0.*recover work and merge on Desktop/);
    expect(screen.getByRole("heading", { name: m.deskTitle })).toBeInTheDocument();
    expect(document.querySelector('[aria-roledescription="phone"]')).not.toBeNull();
    expect(screen.queryByRole("tab", { name: /intent/i })).toBeNull();
    // Companion has the screen to itself: no Desktop window next to it.
    expect(document.querySelector("[data-moment]")).toBeNull();
    expect(screen.getByRole("link", { name: m.tryCompanion })).toHaveAttribute("href", "/companion-app/");
  });

  it("a trigger opens its moment, and deciding it ticks it", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Decide a delivery" }));
    const phoneReplica = document.querySelector<HTMLElement>('[aria-roledescription="phone"]')!;
    fireEvent.click(within(phoneReplica).getByRole("button", { name: "Create the pull request" }));
    fireEvent.click(within(phoneReplica).getByRole("button", { name: "Yes, go ahead" }));
    expect(phoneReplica).toHaveTextContent("Pull request open");
  });

  it("sends only to the scenes it has", () => {
    show("/#demo-rails");
    const scenes = screen.getByRole("group", { name: MOBILE_COPY.en.scenes });
    expect(within(scenes).getByRole("button", { name: "Board & Rails" })).toHaveAttribute("aria-pressed", "true");
    const targets = screen.getAllByRole("link", { name: "See it live" }).map((a) => a.getAttribute("href"));
    for (const href of targets) expect(href).toMatch(/^\/#demo-(intent|rails|loops)$/);
  });

  it("copies the link where there is no share sheet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...window.navigator, language: "en", share: undefined, clipboard: { writeText } });
    show();
    await act(async () => fireEvent.click(screen.getAllByRole("button", { name: MOBILE_COPY.en.send })[0]));
    expect(writeText).toHaveBeenCalledWith("https://specrails.dev/");
    expect(screen.getByText(MOBILE_COPY.en.copied)).toBeInTheDocument();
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
