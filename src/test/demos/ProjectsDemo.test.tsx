import { useEffect, useState, type ReactNode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ProjectsDemo from "@/components/demos/LegacyProjectsDemo";
import { DemoWorldProvider, useDemoWorld, type WorldRun } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

function tick(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** Advances time in small steps until `done()` holds (or gives up). */
function until(done: () => boolean, step = 200, max = 150) {
  for (let i = 0; i < max && !done(); i++) tick(step);
}

/** Polled on every tick, so it looks the label up by text: a role query walks the whole tree each time. */
function enabled(label: string) {
  return screen.queryAllByText(label).some((el) => el.closest("button")?.disabled === false);
}

function openChooser() {
  const nav = screen.getByRole("navigation", { name: "Projects" });
  fireEvent.click(within(nav).getByRole("button", { name: "Add project" }));
  return screen.getByRole("dialog", { name: "Add project" });
}

/** Puts earlier visits to other scenes into the world before the scene under test mounts. */
function Seeded({ projects = [], runs = {}, children }: { projects?: string[]; runs?: Record<number, WorldRun>; children: ReactNode }) {
  const { reportProject, reportRun } = useDemoWorld();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    projects.forEach(reportProject);
    Object.entries(runs).forEach(([id, run]) => reportRun(Number(id), run));
    setReady(true);
    // Seeds once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ready ? <>{children}</> : null;
}

/** The projects the world holds, as the other scenes read them. */
function WorldProjects() {
  const { world } = useDemoWorld();
  return <output aria-label="world projects">{world.projects.join(",")}</output>;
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
    expect(plan).toHaveTextContent("Folder on this computer: ~/code/shop-web");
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
    // In Intent the choice leaves the card, as in the app: no chosen look, no Delegate.
    expect(within(intent).getByText(/exploring on its Intent branch/)).toBeInTheDocument();
    expect(within(intent).queryByRole("button", { name: /Explore/ })).not.toBeInTheDocument();
    expect(within(intent).queryByRole("button", { name: /Delegate/ })).not.toBeInTheDocument();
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

  it("shows the sample project with its backlog and nothing else in an empty world", () => {
    render(<ProjectsDemo />);
    const nav = screen.getByRole("navigation", { name: "Projects" });
    expect(within(nav).getByRole("button", { name: "my-saas-app" })).toHaveAttribute("aria-current", "page");
    // The sample project, then "Add project".
    expect(within(nav).getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "What should ship next in my-saas-app?" })).toBeInTheDocument();
    expect(screen.getByText("6 to do")).toBeInTheDocument();
  });

  it("starts from the world: projects added earlier are in the sidebar and launched specs left the backlog", () => {
    render(
      <DemoWorldProvider>
        <Seeded projects={["billing-service", "chore-board"]} runs={{ 142: { state: "running", rail: 1 }, 143: { state: "merged", rail: 2 } }}>
          <ProjectsDemo />
        </Seeded>
      </DemoWorldProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Projects" });
    const rows = within(nav)
      .getAllByRole("button")
      .map((row) => row.textContent);
    expect(rows).toEqual(["my-saas-app", "billing-service", "chore-board", "Add project"]);
    expect(within(nav).queryByText("Setting up workspace…")).toBeNull();
    expect(screen.getByText("4 to do")).toBeInTheDocument();

    fireEvent.click(within(nav).getByRole("button", { name: "billing-service" }));
    expect(screen.getByRole("heading", { name: "What should ship next in billing-service?" })).toBeInTheDocument();
  });

  describe("reporting to the world", () => {
    function Stage({ visit = 1 }: { visit?: number }) {
      return (
        <DemoWorldProvider>
          <WorldProjects />
          <ProjectsDemo key={visit} />
        </DemoWorldProvider>
      );
    }
    const world = () => screen.getByLabelText("world projects").textContent;

    function addExistingFolder() {
      fireEvent.click(within(openChooser()).getByRole("button", { name: /Existing project/ }));
      fireEvent.click(screen.getByRole("button", { name: "Browse for folder" }));
      fireEvent.click(within(screen.getByRole("dialog", { name: "Add project" })).getByRole("button", { name: "Add project" }));
    }

    it("reports an existing folder once it is registered", () => {
      render(<Stage />);
      expect(world()).toBe("");
      addExistingFolder();
      expect(world()).toBe("");
      tick(800);
      expect(world()).toBe("billing-service");
    });

    it("reports a mission-created project once its workspace is ready", () => {
      render(<Stage />);
      fireEvent.click(within(openChooser()).getByRole("button", { name: /Talk it through in a mission/ }));
      fireEvent.click(screen.getByRole("button", { name: /Try: Add checkout to the shop/ }));
      until(() => enabled("Create project"));
      fireEvent.click(screen.getByRole("button", { name: "Create project" }));
      expect(world()).toBe("");
      until(() => !!screen.queryByText(/Workspace ready/));
      expect(world()).toBe("shop");
    });

    it('reports a Builder-created project at "Register the project"', () => {
      render(<Stage />);
      fireEvent.click(within(openChooser()).getByRole("button", { name: /New project/ }));
      fireEvent.click(screen.getByRole("button", { name: "Surprise me" }));
      fireEvent.click(screen.getByRole("button", { name: /Approve & generate specs/ }));
      until(() => enabled("Create specs"));
      fireEvent.click(screen.getByRole("button", { name: "Create specs" }));
      fireEvent.click(screen.getByRole("button", { name: "Create project" }));
      expect(world()).toBe("");
      until(() => !!screen.queryByText("Project created"));
      expect(world()).toBe("chore-board");
    });

    it("keeps the projects after the scene is reopened, and never lists a folder twice", () => {
      const { rerender } = render(<Stage visit={1} />);
      addExistingFolder();
      tick(800);

      // Reopening the scene (another tab and back, or Restart) starts from that world.
      rerender(<Stage visit={2} />);
      const nav = screen.getByRole("navigation", { name: "Projects" });
      const rows = within(nav)
        .getAllByRole("button")
        .map((row) => row.textContent);
      expect(rows).toEqual(["my-saas-app", "billing-service", "Add project"]);

      // Adding the same folder again selects the project instead of listing it twice.
      addExistingFolder();
      tick(800);
      expect(within(nav).getAllByRole("button", { name: /billing-service/ })).toHaveLength(1);
      expect(within(nav).getByRole("button", { name: "billing-service" })).toHaveAttribute("aria-current", "page");
      expect(world()).toBe("billing-service");
    });
  });

  it("keeps a typed suggested answer equivalent to picking it", () => {
    render(<ProjectsDemo />);
    fireEvent.click(within(openChooser()).getByRole("button", { name: /New project/ }));
    fireEvent.click(screen.getByRole("button", { name: /Try: An app that splits household chores/ }));
    tick(1000);
    fireEvent.click(screen.getByRole("button", { name: "A family with kids" }));
    tick(1000);
    fireEvent.change(screen.getByPlaceholderText("An app that…"), { target: { value: "native mobile app" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    tick(1000);
    expect(screen.getByText(/Chore Board, a mobile app where families add chores/)).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Blueprint" })).toHaveTextContent("TypeScript · React Native · SQLite");
  });
});

describe("ProjectsDemo in the site's language", () => {
  afterEach(() => {
    window.localStorage.removeItem("specrails-web:language");
  });

  it("speaks Spanish with the app's own strings", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <ProjectsDemo />
      </I18nProvider>,
    );
    const nav = await screen.findByRole("navigation", { name: "Proyectos" });
    expect(screen.getByRole("heading", { name: "¿Qué debería salir a continuación en my-saas-app?" })).toBeInTheDocument();
    expect(screen.getByText("6 por hacer")).toBeInTheDocument();

    fireEvent.click(within(nav).getByRole("button", { name: "Añadir proyecto" }));
    const chooser = screen.getByRole("dialog", { name: "Añadir proyecto" });
    expect(chooser).toHaveTextContent("Trae un repositorio existente o construye un proyecto nuevo desde una idea.");
    expect(within(chooser).getByRole("button", { name: /Hablarlo en una misión/ })).toBeInTheDocument();
    expect(within(chooser).getByRole("button", { name: /Proyecto existente/ })).toBeInTheDocument();

    fireEvent.click(within(chooser).getByRole("button", { name: /Proyecto nuevo/ }));
    expect(screen.getByRole("heading", { name: "Describe tu idea de app" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sorpréndeme" }));
    expect(screen.getByRole("region", { name: "Aprobar el blueprint" })).toBeInTheDocument();
    // Sample content is translated too; the product keeps its name.
    expect(screen.getByText(/Chore Board, una app web donde los compañeros de piso añaden tareas/)).toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "Blueprint" })).toHaveTextContent("3 planificados");
  });
});
