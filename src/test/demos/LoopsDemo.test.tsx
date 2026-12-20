import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import LoopsDemo from "@/components/demos/LegacyLoopsDemo";
import { DemoWorldProvider } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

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

/* The Loops window opens on the list; Edit on Implement enters the builder. */
function renderBuilder() {
  render(<LoopsDemo />);
  fireEvent.click(screen.getByRole("button", { name: "Edit Implement" }));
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

  it("opens on the Loops list: built-ins and the template gallery", () => {
    render(<LoopsDemo />);
    expect(screen.getByRole("heading", { name: "Loops" })).toBeInTheDocument();
    expect(screen.getByText("Reusable automation loops — shared across all your projects.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Built-in" })).toBeInTheDocument();
    for (const name of ["Implement", "Fix PR CI", "Test in Mobile Device"]) expect(screen.getByText(name)).toBeInTheDocument();
    expect(screen.getByText("68 nodes")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Templates" })).toBeInTheDocument();
    expect(screen.getByText("Ship & Green")).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Add node" })).toBeNull();
  });

  it("filters the template gallery by category and search", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("button", { name: /^DevOps/ }));
    expect(screen.getByText("Deploy Check")).toBeInTheDocument();
    expect(screen.queryByText("Ship & Green")).toBeNull();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search templates…" }), { target: { value: "zzz" } });
    expect(screen.getByText("No templates match your filters.")).toBeInTheDocument();
    /* The empty gallery repeats Clear filters under its message, as in the app. */
    const clear = screen.getAllByRole("button", { name: "Clear filters" });
    expect(clear).toHaveLength(2);
    fireEvent.click(clear[1]);
    expect(screen.getByText("Ship & Green")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  it("offers Export once a loop is ticked", () => {
    render(<LoopsDemo />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Implement" }));
    expect(screen.getByText("Export (1)")).toBeInTheDocument();
  });

  it("opens the builder from Edit and returns with the Back arrow", () => {
    renderBuilder();
    expect(screen.getByRole("textbox", { name: "Loop name" })).toHaveValue("Implement");
    expect(screen.getByRole("note")).toHaveTextContent(/^Built-in loop\./);
    fireEvent.click(screen.getByRole("button", { name: "Back to Loops" }));
    expect(screen.getByRole("heading", { name: "Built-in" })).toBeInTheDocument();
  });

  it("shows the built-in Implement graph, without a Loop Decider", () => {
    renderBuilder();
    for (const name of ["Architect", "Validate OpenSpec", "Developer", "Verify candidate", "Reviewer", "Review acceptance policy", "Archive OpenSpec", "Fixer", "End"]) {
      expect(screen.getByRole("button", { name: new RegExp(`^${name} step`) })).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: /^Decision step/ })).toBeNull();
  });

  it("sends failing tests to the Fixer and verifies again before finishing", () => {
    renderBuilder();
    expect(screen.getByText("Ready")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    expect(screen.getByText(/Running · iter 1/)).toBeInTheDocument();

    let sawIter2 = false;
    let sawFailure = false;
    for (let i = 0; i < 120 && !screen.queryByText("Completed"); i++) {
      tick(200);
      if (screen.queryAllByText(/iter 2/).length > 0) sawIter2 = true;
      if (document.querySelector('button[aria-label^="Verify candidate step"][aria-label*="failed"]')) sawFailure = true;
    }

    expect(sawIter2).toBe(true);
    expect(sawFailure).toBe(true);
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText(/Loop finished in 2 iterations/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Fixer step.*done/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^End step.*done/ })).toBeInTheDocument();
  }, RUN_TIMEOUT);

  it("routes a rejected review through the Fixer", () => {
    renderBuilder();
    fireEvent.click(screen.getByRole("radio", { name: "Review rejects" }));
    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    let sawRejection = false;
    for (let i = 0; i < 120 && !screen.queryByText("Completed"); i++) {
      tick(200);
      if (document.querySelector('button[aria-label^="Review acceptance policy step"][aria-label*="failed"]')) sawRejection = true;
    }
    expect(sawRejection).toBe(true);
    expect(screen.getByText(/Loop finished in 2 iterations/)).toBeInTheDocument();
  }, RUN_TIMEOUT);

  it("passes on the first iteration when the scenario says so", () => {
    renderBuilder();
    fireEvent.click(screen.getByRole("radio", { name: "Passes" }));
    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    for (let i = 0; i < 120 && !screen.queryByText("Completed"); i++) tick(200);
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.getByText(/Loop finished in 1 iteration$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fixer step: correct" })).toBeInTheDocument();
  }, RUN_TIMEOUT);

  it("shows the selected node in the inspector", () => {
    renderBuilder();
    const reviewer = screen.getByRole("button", { name: /^Reviewer step/ });
    fireEvent.click(reviewer);
    expect(reviewer).toHaveAttribute("aria-pressed", "true");
    const inspector = screen.getByRole("complementary", { name: "Inspector" });
    expect(inspector).toHaveTextContent("roleId");
    expect(inspector).toHaveTextContent("assess");
  });

  it("nudges the focused node with arrow keys and adds nodes from the palette", () => {
    renderBuilder();
    const verify = screen.getByRole("button", { name: /^Verify candidate step/ });
    const before = verify.style.left;
    fireEvent.keyDown(verify, { key: "ArrowRight" });
    expect(verify.style.left).not.toBe(before);

    const palette = screen.getByRole("navigation", { name: "Add node" });
    fireEvent.click(screen.getAllByRole("button", { name: /Shell/ }).find((b) => palette.contains(b))!);
    const shell = screen.getByRole("button", { name: /^Shell step/ });
    expect(shell).toHaveAttribute("aria-pressed", "true");
    /* A new Shell piece starts empty: its required params and the outcomes the catalog gives it. */
    const inspector = screen.getByRole("complementary", { name: "Inspector" });
    expect(inspector).toHaveTextContent("argv");
    expect(inspector).toHaveTextContent("repositoryId");
    expect(shell).toHaveTextContent("okfailfailed");
  });
  it("saves and publishes the loop", () => {
    renderBuilder();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("status")).toHaveTextContent("Loop saved");
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    /* Publishing returns to the list, as in the app. */
    expect(screen.getByRole("status")).toHaveTextContent("Loop published");
    expect(screen.getByRole("heading", { name: "Built-in" })).toBeInTheDocument();
  });

  it("renames, configures and deletes a step added from the palette", () => {
    renderBuilder();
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
    expect(inspector).toHaveTextContent("Select a node to edit it.");
  });

  it("toggles optional params and retry settings in the inspector", () => {
    renderBuilder();
    fireEvent.click(screen.getByRole("button", { name: /^Developer step/ }));
    const inspector = screen.getByRole("complementary", { name: "Inspector" });
    fireEvent.click(screen.getByRole("button", { name: "Add timeoutMs" }));
    expect(screen.getByRole("button", { name: "Remove timeoutMs" })).toBeInTheDocument();
    expect(inspector).toHaveTextContent("timeoutMs");
    fireEvent.click(screen.getByRole("button", { name: "Add maxAttempts" }));
    expect(screen.getByRole("button", { name: "Remove maxAttempts" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove maxAttempts" }));
    expect(screen.getByRole("button", { name: "Add maxAttempts" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove maxAttempts" })).toBeNull();
  });

  it("asks before leaving the builder with unsaved edits", () => {
    renderBuilder();
    fireEvent.keyDown(screen.getByRole("button", { name: /^Verify candidate step/ }), { key: "ArrowRight" });
    fireEvent.click(screen.getByRole("button", { name: "Back to Loops" }));
    const dialog = screen.getByRole("alertdialog", { name: "Save changes before leaving?" });
    expect(dialog).toHaveTextContent("This loop has unsaved edits.");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("textbox", { name: "Loop name" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back to Loops" }));
    fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(screen.getByRole("heading", { name: "Built-in" })).toBeInTheDocument();

    /* Saving first leaves without asking. */
    fireEvent.click(screen.getByRole("button", { name: "Edit Implement" }));
    fireEvent.keyDown(screen.getByRole("button", { name: /^Verify candidate step/ }), { key: "ArrowRight" });
    fireEvent.click(screen.getByRole("button", { name: "Back to Loops" }));
    fireEvent.click(screen.getByRole("button", { name: "Save and leave" }));
    expect(screen.getByRole("heading", { name: "Built-in" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("deletes an added step with the keyboard and keeps built-in steps", () => {
    renderBuilder();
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
    renderBuilder();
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
    renderBuilder();
    fireEvent.click(screen.getByRole("button", { name: /run loop/i }));
    tick(2000);
    fireEvent.click(screen.getByRole("button", { name: /restart run/i }));
    expect(screen.getByText(/Running · iter 1/)).toBeInTheDocument();
  });

  it("behaves the same under a shared world: it has no project data to hydrate", () => {
    render(
      <DemoWorldProvider>
        <LoopsDemo />
      </DemoWorldProvider>,
    );
    expect(screen.getByText("68 nodes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit Implement" }));
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });
});

describe("LoopsDemo in the site's language", () => {
  beforeEach(() => {
    window.localStorage.setItem("specrails-web:language", "es");
  });
  afterEach(() => {
    window.localStorage.clear();
  });

  it("shows the list and the builder with the app's Spanish strings", async () => {
    render(
      <I18nProvider>
        <LoopsDemo />
      </I18nProvider>,
    );
    expect(await screen.findByRole("heading", { name: "Integrados" })).toBeInTheDocument();
    expect(screen.getByText("Bucles de automatización reutilizables — compartidos entre todos tus proyectos.")).toBeInTheDocument();
    expect(screen.getByText("68 nodos")).toBeInTheDocument();
    expect(screen.getByText("Arreglar CI del PR")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Plantillas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Pruebas/ })).toBeInTheDocument();

    /* The gallery searches the translated names. */
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar plantillas…" }), { target: { value: "cobertura" } });
    expect(screen.getByText("Subir cobertura")).toBeInTheDocument();
    expect(screen.queryByText("Ship & Green")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Editar Implementar" }));
    expect(screen.getByRole("textbox", { name: "Nombre del loop" })).toHaveValue("Implementar");
    expect(screen.getByRole("note")).toHaveTextContent(/^Loop integrado\./);
    /* Piece names follow the app; the names given to steps and their params are data. */
    expect(screen.getByRole("button", { name: /^Paso Validate OpenSpec/ })).toHaveTextContent("Validar OpenSpec");
    expect(screen.getByRole("button", { name: "Paso Fixer: correct" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Añadir nodo" })).toHaveTextContent("Control de flujo");
    expect(screen.getByText("Listo")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ejecutar loop" }));
    expect(screen.getByText("En ejecución · iter 1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByRole("status")).toHaveTextContent("Loop guardado");
  });
});
