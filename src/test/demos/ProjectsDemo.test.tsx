import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ProjectsDemo from "@/components/demos/ProjectsDemo";

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** Advances time in small steps until `done()` holds (or gives up). */
function until(done: () => boolean, step = 200, max = 150) {
  for (let i = 0; i < max && !done(); i++) tick(step);
}

function enabled(name: string) {
  const button = screen.queryByRole("button", { name });
  return !!button && !(button as HTMLButtonElement).disabled;
}

function openChooser() {
  const nav = screen.getByRole("navigation", { name: "Projects" });
  fireEvent.click(within(nav).getByRole("button", { name: "Add project" }));
  return screen.getByRole("dialog", { name: "Add project" });
}

describe("ProjectsDemo", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("opens the chooser with the three modes from the sidebar", () => {
    render(<ProjectsDemo />);
    const dialog = openChooser();
    expect(dialog).toHaveTextContent("Bring an existing repository, or build a brand-new project from an idea.");
    expect(within(dialog).getByRole("button", { name: /Talk it through in a mission/ })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /Existing project.*clone one from GitHub/ })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: /New project.*Milestone-1 backlog/ })).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("registers an existing project, then its workspace setup settles", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /Existing project/ }));
    const form = screen.getByRole("dialog", { name: "Add project" });
    expect(form).toHaveTextContent("All required tools detected");
    expect(form).toHaveTextContent("Multi-repository setup");
    const submit = within(form).getByRole("button", { name: "Add project" });
    expect(submit).toBeDisabled();

    fireEvent.click(within(form).getByRole("button", { name: "Browse for folder" }));
    expect(within(form).getByLabelText(/Project path/)).toHaveValue("/Users/me/code/billing-service");
    expect(within(form).getByLabelText(/Display name/)).toHaveValue("billing-service");

    fireEvent.click(submit);
    expect(within(form).getByRole("button", { name: "Adding..." })).toBeDisabled();
    tick(800);

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText('Project "billing-service" registered')).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Projects" });
    expect(within(nav).getByRole("button", { name: /billing-service.*Setting up workspace…/ })).toBeInTheDocument();

    tick(4000);
    expect(within(nav).getByRole("button", { name: "billing-service" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).queryByText("Setting up workspace…")).toBeNull();
  });

  it("clones from GitHub into the project path", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /Existing project/ }));
    // The first one sits under the project path; "Additional folders" has its own.
    fireEvent.click(screen.getAllByRole("button", { name: "Clone from GitHub" })[0]);
    const clone = screen.getByRole("dialog", { name: "Clone from GitHub" });
    fireEvent.click(within(clone).getByRole("button", { name: "Clone repository" }));
    expect(clone).toHaveTextContent("Cloning… This may take a few minutes.");
    tick(1500);
    const form = screen.getByRole("dialog", { name: "Add project" });
    expect(within(form).getByLabelText(/Project path/)).toHaveValue("/Users/me/projects/billing-service");
  });

  it("builds a new project: interview, blueprint, specs, commit and creation", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /New project/ }));
    expect(screen.getByRole("heading", { name: "Describe your app idea" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("An app that…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Surprise me" })).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("An app that…"), { target: { value: "An app that splits chores" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    tick(1000);
    fireEvent.click(screen.getByRole("button", { name: "Flatmates" }));
    tick(1000);
    fireEvent.click(screen.getByRole("button", { name: "Web app" }));
    tick(1000);

    const blueprint = screen.getByRole("complementary", { name: "Blueprint" });
    for (const label of ["Product", "Core flow", "Platform", "Stack", "Milestones", "Assumptions"]) {
      expect(blueprint).toHaveTextContent(label);
    }
    expect(blueprint).toHaveTextContent("3 planned");
    expect(within(blueprint).getByRole("button", { name: "Create specs" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /Approve & generate specs/ }));
    expect(screen.getByText("Outlining the Milestone-1 specs…")).toBeInTheDocument();
    let sawWriting = false;
    let sawAudit = false;
    until(() => {
      if (screen.queryByText("Writing specs 1–2 of 6 in full…")) sawWriting = true;
      if (screen.queryByText("Auditing all 6 specs…")) sawAudit = true;
      return !!screen.queryByText("6 specs · complete");
    });
    expect(sawWriting).toBe(true);
    expect(sawAudit).toBe(true);
    expect(blueprint).toHaveTextContent("Milestone 1 specs (6)");
    expect(blueprint).toHaveTextContent("Complete");

    fireEvent.click(within(blueprint).getByRole("button", { name: "Create specs" }));
    const commit = screen.getByRole("region", { name: "Create the project" });
    expect(within(commit).getByLabelText(/Location/)).toHaveValue("~/projects/chore-board");
    expect(within(commit).getByRole("checkbox", { name: "Claude" })).toBeChecked();
    fireEvent.click(within(commit).getByRole("checkbox", { name: "Codex" }));
    expect(within(commit).getByRole("checkbox", { name: "Codex" })).toBeChecked();

    fireEvent.click(within(commit).getByRole("button", { name: "Create project" }));
    expect(screen.getByText("Create project folder")).toBeInTheDocument();
    until(() => !!screen.queryByText("Project created"));
    expect(screen.getByText("Your Milestone-1 backlog is on the board, labeled M1.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Launch Milestone 1/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
    // The done screen stays and shows the live Milestone-1 card.
    expect(screen.getByText("0 of 6 delivered · 0 done")).toBeInTheDocument();
    expect(screen.getByText("Running · 8s")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open the project" }));
    const nav = screen.getByRole("navigation", { name: "Projects" });
    expect(within(nav).getByRole("button", { name: "chore-board" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: "What should ship next in chore-board?" })).toBeInTheDocument();
    expect(screen.getByText("5 to do")).toBeInTheDocument();
  });

  it("lets the Builder decide everything with Surprise me", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /New project/ }));
    fireEvent.click(screen.getByRole("button", { name: "Surprise me" }));
    expect(screen.getByRole("region", { name: "Approve the blueprint" })).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Blueprint" })).toHaveTextContent("TypeScript · React · SQLite");
  });

  it("talks it through in a mission: workspace plan, setup, then the Intent card", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /Talk it through in a mission/ }));
    expect(screen.getByRole("heading", { name: "What's your mission today?" })).toBeInTheDocument();
    expect(screen.getByText("Listening")).toBeInTheDocument();
    expect(screen.getByText("Write your idea below")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Try: Add checkout to the shop/ }));
    expect(screen.getByText("Mission started")).toBeInTheDocument();
    until(() => enabled("Create project"));

    const plan = screen.getByRole("group", { name: "Workspace for this work" });
    expect(plan).toHaveTextContent("Already in Specrails at ~/code/shop-web");
    expect(plan).toHaveTextContent("Will be cloned here:");
    expect(plan).toHaveTextContent("Will be created here:");
    expect(within(plan).getByLabelText("Clone destination for shop-api")).toHaveValue("~/repos/shop-api");

    // Untick the new repository: the plan sets up only the other two.
    fireEvent.click(within(plan).getByRole("checkbox", { name: "shop-payments" }));
    fireEvent.click(within(plan).getByRole("button", { name: "Create project" }));
    expect(plan).toHaveTextContent("Setting up the workspace…");
    let sawCloning = false;
    until(() => {
      if (screen.queryByText(/Cloning… \d+%/)) sawCloning = true;
      return !!screen.queryByText(/Workspace ready/);
    });
    expect(sawCloning).toBe(true);
    expect(screen.getByText("Workspace ready: created project “shop” with shop-web, shop-api.")).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Projects" });
    expect(within(nav).getByRole("button", { name: /^shop\s*Setting up workspace…/ })).toBeInTheDocument();

    until(() => !!screen.queryByRole("region", { name: "Intent" }));
    const intent = screen.getByRole("region", { name: "Intent" });
    fireEvent.click(within(intent).getByRole("button", { name: /Explore/ }));
    expect(within(intent).getByRole("button", { name: /Explore/ })).toHaveAttribute("aria-pressed", "true");
    expect(within(intent).getByRole("button", { name: /Delegate/ })).toBeDisabled();
    expect(screen.getByText(/Opening an Intent session/)).toBeInTheDocument();
  });

  it("dismisses the workspace plan with Not now", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /Talk it through in a mission/ }));
    fireEvent.change(screen.getByLabelText("Message the agent"), { target: { value: "Add checkout to the shop" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    until(() => enabled("Not now"));
    fireEvent.click(screen.getByRole("button", { name: "Not now" }));
    expect(screen.getByText("Workspace plan dismissed.")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Workspace for this work" })).toBeNull();
  });
});
