import { describe, it, expect } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Navbar from "@/components/Navbar";

function renderNavbar(initialPath = "/") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Navbar />
    </MemoryRouter>,
  );
}

describe("Navbar", () => {
  it("renders the specrails logo", () => {
    renderNavbar();
    const logo = document.querySelector("[data-logo='nav']");
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute("aria-label", "Specrails");
    expect(logo?.querySelector("svg")).toBeInTheDocument();
  });

  it("renders a GitHub link pointing to specrails-desktop", () => {
    renderNavbar();
    const githubLinks = screen
      .getAllByRole("link")
      .filter((el) =>
        el
          .getAttribute("href")
          ?.includes("github.com/fjpulidop/specrails-desktop"),
      );
    expect(githubLinks.length).toBeGreaterThan(0);
  });

  it("renders navigation anchors for main sections", () => {
    renderNavbar();
    expect(screen.getByRole("link", { name: /^product$/i })).toHaveAttribute(
      "href",
      "/#product",
    );
    expect(screen.getByRole("link", { name: /^workflow$/i })).toHaveAttribute(
      "href",
      "/#specs",
    );
    /* Companion scrolls to the landing section; the app itself lives at /companion-app/. */
    expect(screen.getByRole("link", { name: /^companion$/i })).toHaveAttribute(
      "href",
      "/#companion",
    );
    expect(screen.getByRole("link", { name: /^cloud$/i })).toHaveAttribute("href", "/cloud");
  });

  it("does not render legacy Core or Hub nav links", () => {
    const { container } = renderNavbar();
    expect(container.querySelector('[href="/core"]')).toBeNull();
    expect(container.querySelector('[href="/#hub-showcase"]')).toBeNull();
  });

  it("renders a desktop Docs dropdown trigger", () => {
    renderNavbar();
    expect(screen.getByRole("button", { name: /^docs$/i })).toBeInTheDocument();
  });

  it("exposes a mobile hamburger that reveals the Docs link in the drawer", async () => {
    const user = userEvent.setup();
    renderNavbar("/");

    // Docs now lives inside the mobile Sheet drawer, not in the top bar.
    const menuButton = screen.getByRole("button", { name: /open menu/i });
    expect(menuButton).toBeInTheDocument();

    await user.click(menuButton);

    const drawer = await screen.findByRole("dialog");
    const docsLink = within(drawer).getByRole("link", { name: /^docs$/i });
    expect(docsLink).toHaveAttribute("href", "/docs");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(menuButton).toHaveFocus());
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
  });

  it("offers a Download CTA pointing to /download", () => {
    renderNavbar();
    const downloadLinks = screen
      .getAllByRole("link", { name: /download/i })
      .filter((el) => el.getAttribute("href") === "/download");
    expect(downloadLinks.length).toBeGreaterThan(0);
  });
});
