import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import CloudPage from "@/pages/CloudPage";
import { PHONE_QUERY } from "@/hooks/usePhoneLayout";
import { CLOUD_COPY } from "@/lib/cloud-copy";
import { DEMO_COPY } from "@/lib/demo-copy";
import { I18nProvider, LANGUAGE_IDS } from "@/lib/i18n";

const original = window.matchMedia;
const c = CLOUD_COPY.en;
const texts = (value: unknown): string[] => (typeof value === "string" ? [value] : Object.values(value as object).flatMap(texts));

afterEach(async () => {
  await act(async () => cleanup());
  window.matchMedia = original;
});

const show = () =>
  render(
    <I18nProvider>
      <MemoryRouter initialEntries={["/cloud"]}>
        <CloudPage />
      </MemoryRouter>
    </I18nProvider>,
  );
const desktop = async () => (await screen.findByTitle(/^Specrails Desktop/)) as HTMLIFrameElement;

describe("CloudPage", () => {
  it("opens on the app itself, on its Cloud scene, and starts it over", async () => {
    show();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(`${c.title} ${c.accent}`);
    expect(document.title).toBe(`Specrails Cloud — ${c.title} ${c.accent}`);
    const running = await desktop();
    expect(new URL(running.src).searchParams.get("scene")).toBe("cloud");
    expect(screen.getByText(new RegExp(`^${DEMO_COPY.en.tryIt}`)).parentElement).toHaveTextContent(DEMO_COPY.en.tabs.cloud.hint);
    fireEvent.click(screen.getByRole("button", { name: DEMO_COPY.en.restart }));
    expect(await desktop()).not.toBe(running);
  });

  it("says what it gives, how it works, what it keeps and what it does not do", () => {
    show();
    for (const { title, body } of [...c.can, ...c.how, ...c.not]) expect(screen.getByRole("heading", { level: 3, name: title }).closest("li")).toHaveTextContent(body);
    for (const [title, pieces] of [[c.goes, c.going], [c.stays, c.staying]] as const) {
      const list = screen.getByRole("heading", { level: 3, name: title }).parentElement!;
      expect(within(list).getAllByRole("listitem").map((piece) => piece.textContent)).toEqual(pieces);
    }
    expect(screen.getByRole("link", { name: c.privacy })).toHaveAttribute("href", "/privacy#cloud");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(expect.arrayContaining(["/download", "/companion"]));
  });

  it("says that it is not open to everybody yet", () => {
    show();
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    expect(within(hero).getByText(c.soon)).toBeInTheDocument();
    expect(within(hero).getByText(c.invited)).toBeInTheDocument();
  });

  it("puts the figure in the place of the app on a phone, where Desktop does not fit", () => {
    window.matchMedia = ((query: string) => ({ ...original(query), matches: query === PHONE_QUERY })) as typeof window.matchMedia;
    const { container } = show();
    expect(container.querySelector("iframe")).toBeNull();
    const figure = screen.getByRole("figure");
    expect(screen.getByRole("heading", { level: 1 }).closest("section")).toContainElement(figure);
    for (const { name, here, there } of c.figure.rows) {
      const [laptop, ...others] = within(figure).getAllByText(name).map((row) => row.closest("li"));
      expect(laptop).toHaveTextContent(here);
      for (const other of others) expect(other).toHaveTextContent(there);
    }
  });

  it("moves the figure while it is in sight, and not for ever", () => {
    window.matchMedia = ((query: string) => ({ ...original(query), matches: query === PHONE_QUERY })) as typeof window.matchMedia;
    let see: (seen: boolean) => void = () => undefined;
    vi.stubGlobal("IntersectionObserver", class {
      constructor(told: IntersectionObserverCallback) {
        see = (isIntersecting) => act(() => told([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver));
      }
      observe() {}
      disconnect() {}
    });
    show();
    const figure = screen.getByRole("figure");
    see(false);
    expect(figure).not.toHaveAttribute("data-running");
    see(true);
    expect(figure).toHaveAttribute("data-running");
    expect(figure.innerHTML).not.toContain("infinite");
    vi.unstubAllGlobals();
  });

  it("has its copy, complete and translated, in every language", () => {
    const english = texts(c);
    for (const id of LANGUAGE_IDS) {
      const copy = texts(CLOUD_COPY[id]);
      expect(copy, id).toHaveLength(english.length);
      for (const value of copy) expect(value.trim(), id).not.toBe("");
      if (id !== "en") expect(copy.filter((value) => english.includes(value) && value.length > 12), id).toEqual([]);
    }
  });
});
