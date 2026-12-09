import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Index from "@/pages/Index";

function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function renderIndex(hash = "") {
  return render(
    <QueryClientProvider client={makeQueryClient()}>
      <MemoryRouter initialEntries={[`/${hash}`]}>
        <Index />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("Index page", () => {
  it("renders without crashing", () => {
    expect(() => renderIndex()).not.toThrow();
  });

  it("renders the Navbar", () => {
    renderIndex();
    const logo = document.querySelector("[data-logo='nav']");
    expect(logo).toBeInTheDocument();
  });

  it("leads with missions and shows the interactive product demos", async () => {
    renderIndex();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Start with a mission.",
    );
    /* Live replicas of the app replace the old screen recordings. */
    expect(screen.getAllByRole("tab").length).toBeGreaterThanOrEqual(3);
    /* The page opens on the app itself: the first scene is a mission in Intent. */
    expect(screen.getByRole("tab", { name: /intent/i })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByRole("textbox", { name: "Message to the agent" })).toBeInTheDocument();
    expect(document.querySelector("video")).toBeNull();
    expect(document.querySelector("#main-content")).toBeInTheDocument();
  });

  it("keeps a complete heading outline before the recording cards", () => {
    renderIndex();
    const levels = screen.getAllByRole("heading").map(heading => Number(heading.tagName.slice(1)));
    for (let i = 1; i < levels.length; i++) expect(levels[i]).toBeLessThanOrEqual(levels[i - 1] + 1);
  });

  it("contains elements with section ids", () => {
    renderIndex();
    const sections = document.querySelectorAll("section, [id]");
    expect(sections.length).toBeGreaterThan(0);
  });
});
