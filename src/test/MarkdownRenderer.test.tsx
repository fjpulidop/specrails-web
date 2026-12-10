import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe("MarkdownRenderer", () => {
  it("renders heading from markdown", () => {
    renderWithRouter(<MarkdownRenderer content="# Hello" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Hello"
    );
  });

  it("renders a link for internal .md links", () => {
    renderWithRouter(
      <MarkdownRenderer
        content="[First run](installing-and-first-run.md)"
        doc={{ category: "getting-started", sourceSlug: "what-is-specrails" }}
      />,
    );
    const link = screen.getByRole("link", { name: "First run" });
    expect(link).toHaveAttribute(
      "href",
      "/docs/getting-started-installing-and-first-run",
    );
  });

  it("renders external links with target blank", () => {
    renderWithRouter(
      <MarkdownRenderer content="[GitHub](https://github.com)" />
    );
    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("gives every code block a copy button", () => {
    renderWithRouter(
      <MarkdownRenderer content={"```bash\nnpm install -g specrails-desktop\n```"} />
    );
    expect(
      screen.getByRole("button", { name: /copy code/i })
    ).toBeInTheDocument();
  });

  it("renders a [!NOTE] blockquote as a callout card", () => {
    renderWithRouter(
      <MarkdownRenderer content={"> [!NOTE]\n> Specs run locally."} />
    );
    expect(screen.getByText("Note")).toBeInTheDocument();
    expect(screen.getByText(/specs run locally/i)).toBeInTheDocument();
    // No raw marker should leak into the output.
    expect(screen.queryByText(/\[!NOTE\]/)).not.toBeInTheDocument();
  });

  it("renders a [!WARNING] blockquote as a warning callout", () => {
    renderWithRouter(
      <MarkdownRenderer content={"> [!WARNING]\n> This blocks the PR."} />
    );
    expect(screen.getByText("Warning")).toBeInTheDocument();
  });

  it("leaves a plain blockquote untouched", () => {
    renderWithRouter(<MarkdownRenderer content={"> just a quote"} />);
    expect(screen.queryByText("Note")).not.toBeInTheDocument();
    expect(screen.getByText(/just a quote/i)).toBeInTheDocument();
  });

  it("adds anchor ids to headings (rehype-slug)", () => {
    renderWithRouter(<MarkdownRenderer content={"## Getting Started"} />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.id).toBe("getting-started");
  });
});

it('does not restore unsafe protocols when resolving documentation links',()=>{
  renderWithRouter(<MarkdownRenderer content={'[Unsafe](javascript:alert%281%29)\n\n[Relative external](//example.com)'} />);
  expect(screen.getByText('Unsafe').closest('a')).not.toHaveAttribute('href','javascript:alert%281%29');
  expect(screen.getByRole('link',{name:'Relative external'})).toHaveAttribute('target','_blank');
});
it('keeps wide tables inside their own scroll container and heading links keyboard accessible',()=>{
  renderWithRouter(<MarkdownRenderer content={'## Contracts\n\n| Field | Value |\n| --- | --- |\n| scope | repository |'} />);
  expect(screen.getByRole('table').parentElement).toHaveClass('overflow-x-auto');
  expect(screen.getByRole('link',{name:'Link to this section'})).not.toHaveAttribute('tabindex','-1');
});
it('keeps a heading’s fixed anchor as its id, out of the title',()=>{
  renderWithRouter(<MarkdownRenderer content={'## Límites de gasto {#daily-budget}'} />);
  const heading = screen.getByRole('heading',{level:2});
  expect(heading.id).toBe('daily-budget');
  expect(heading).toHaveTextContent(/^Límites de gasto$/);
});
