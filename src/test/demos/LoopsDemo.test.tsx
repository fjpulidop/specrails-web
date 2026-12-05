import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import LoopsDemo from "@/components/demos/LoopsDemo";

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/* jsdom has no PointerEvent and drops button/clientX/clientY from the init, so set them on the event itself. */
function pointer(el: Element, type: "pointerDown" | "pointerMove" | "pointerUp", x: number, y: number) {
  const event = createEvent[type](el, { button: 0, pointerId: 1 });
  Object.defineProperties(event, { button: { value: 0 }, pointerId: { value: 1 }, clientX: { value: x }, clientY: { value: y } });
  fireEvent(el, event);
}

/* Full runs step through ~20 nodes on fake timers; give them room when the suite runs in parallel. */
const RUN_TIMEOUT = 20_000;

describe("LoopsDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the built-in Implement graph, without a Loop Decider", () => {
    render(<LoopsDemo />);
    for (const name of ["Architect", "Validate OpenSpec", "Developer", "Verify candidate", "Reviewer", "Acceptance", "Archive OpenSpec", "Fixer", "End"]) {
      expect(screen.getByRole("button", { name: new RegExp(`^${name} step`) })).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: /^Decision step/ })).toBeNull();
  });

  it("sends failing tests to the Fixer and verifies again before finishing", () => {
    render(<LoopsDemo />);
    expect(screen.getByText("Ready")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    expect(screen.getByText(/Running · iter 1/)).toBeInTheDocument();

    let sawIter2 = false;
    let sawFailure = false;
    for (let i = 0; i < 120 && !screen.queryByText("Completed"); i++) {
      tick(200);
      if (screen.queryAllByText(/iter 2/).length > 0) sawIter2 = true;
      if (screen.queryByRole("button", { name: /^Verify candidate step.*failed/ })) sawFailure = true;
    }

    expect(sawIter2).toBe(true);
    expect(sawFailure).toBe(true);
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText(/Loop finished in 2 iterations/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Fixer step.*done/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^End step.*done/ })).toBeInTheDocument();
  }, RUN_TIMEOUT);

  it("routes a rejected review through the Fixer", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "Review rejects" }));
    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    let sawRejection = false;
    for (let i = 0; i < 120 && !screen.queryByText("Completed"); i++) {
      tick(200);
      if (screen.queryByRole("button", { name: /^Acceptance step.*failed/ })) sawRejection = true;
    }
    expect(sawRejection).toBe(true);
    expect(screen.getByText(/Loop finished in 2 iterations/)).toBeInTheDocument();
  }, RUN_TIMEOUT);

  it("passes on the first iteration when the scenario says so", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "Passes" }));
    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    for (let i = 0; i < 120 && !screen.queryByText("Completed"); i++) tick(200);
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText(/Loop finished in 1 iteration$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fixer step: role · correct" })).toBeInTheDocument();
  }, RUN_TIMEOUT);

  it("shows the selected node in the inspector", () => {
    render(<LoopsDemo />);
    const reviewer = screen.getByRole("button", { name: /^Reviewer step/ });
    fireEvent.click(reviewer);
    expect(reviewer).toHaveAttribute("aria-pressed", "true");
    const inspector = screen.getByRole("complementary", { name: "Inspector" });
    expect(inspector).toHaveTextContent("roleId");
    expect(inspector).toHaveTextContent("assess");
  });

  it("nudges the focused node with arrow keys and adds nodes from the palette", () => {
    render(<LoopsDemo />);
    const verify = screen.getByRole("button", { name: /^Verify candidate step/ });
    const before = verify.style.left;
    fireEvent.keyDown(verify, { key: "ArrowRight" });
    expect(verify.style.left).not.toBe(before);

    const palette = screen.getByRole("navigation", { name: "Add node" });
    fireEvent.click(screen.getAllByRole("button", { name: /Shell/ }).find((b) => palette.contains(b))!);
    const shell = screen.getByRole("button", { name: /^Shell step/ });
    expect(shell).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("complementary", { name: "Inspector" })).toHaveTextContent("npm run build");
  });
  it("saves and publishes the loop", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(screen.getByRole("button", { name: "Published" })).toBeInTheDocument();
  });

  it("renames, configures and deletes a step added from the palette", () => {
    render(<LoopsDemo />);
    const palette = screen.getByRole("navigation", { name: "Add node" });
    fireEvent.click(screen.getAllByRole("button", { name: /Gate/ }).find((b) => palette.contains(b))!);
    const inspector = screen.getByRole("complementary", { name: "Inspector" });

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Budget check" } });
    const gate = screen.getByRole("button", { name: /^Budget check step/ });
    expect(gate).toHaveTextContent("Gate");

    /* A built-in step cannot be deleted; an added one can. */
    fireEvent.click(screen.getByRole("button", { name: /^Reviewer step/ }));
    expect(screen.getByRole("button", { name: "Built-in steps cannot be deleted in this demo" })).toBeDisabled();
    fireEvent.click(gate);
    fireEvent.click(screen.getByRole("button", { name: "Delete Budget check" }));
    expect(screen.queryByRole("button", { name: /^Budget check step/ })).toBeNull();
    expect(inspector).toHaveTextContent("Implement");
  });

  it("toggles optional params and retry settings in the inspector", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("button", { name: /^Developer step/ }));
    const timeout = screen.getByRole("button", { name: /timeoutMs/ });
    fireEvent.click(timeout);
    expect(timeout).toHaveAttribute("aria-pressed", "true");
    expect(timeout).toHaveTextContent("600000");
    const attempts = screen.getByRole("button", { name: /maxAttempts/ });
    fireEvent.click(attempts);
    expect(attempts).toHaveTextContent("3");
    fireEvent.click(attempts);
    expect(attempts).toHaveAttribute("aria-pressed", "false");
  });

  it("deletes an added step with the keyboard and keeps built-in steps", () => {
    render(<LoopsDemo />);
    const palette = screen.getByRole("navigation", { name: "Add node" });
    fireEvent.click(screen.getAllByRole("button", { name: /Question/ }).find((b) => palette.contains(b))!);
    const question = screen.getByRole("button", { name: /^Question step/ });
    fireEvent.keyDown(question, { key: "Delete" });
    expect(screen.queryByRole("button", { name: /^Question step/ })).toBeNull();
    const architect = screen.getByRole("button", { name: /^Architect step/ });
    fireEvent.keyDown(architect, { key: "Backspace" });
    expect(screen.getByRole("button", { name: /^Architect step/ })).toBeInTheDocument();
  });

  it("drags a node to a new position without selecting it by click", () => {
    render(<LoopsDemo />);
    const fixer = screen.getByRole("button", { name: /^Fixer step/ });
    const before = { left: fixer.style.left, top: fixer.style.top };
    pointer(fixer, "pointerDown", 100, 100);
    pointer(fixer, "pointerMove", 140, 160);
    pointer(fixer, "pointerUp", 140, 160);
    fireEvent.click(fixer);
    expect({ left: fixer.style.left, top: fixer.style.top }).not.toEqual(before);
    expect(fixer).toHaveAttribute("aria-pressed", "true");
  });

  it("restarts a run that is in progress", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    tick(2000);
    fireEvent.click(screen.getByRole("button", { name: /restart run/i }));
    expect(screen.getByText(/Running · iter 1/)).toBeInTheDocument();
  });
});
