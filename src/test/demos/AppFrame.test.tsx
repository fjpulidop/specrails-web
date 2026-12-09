import { useEffect } from "react";
import { render, screen } from "@testing-library/react";
import { AppWindow } from "@/components/demos/AppFrame";
import { DemoWorldProvider, useDemoWorld } from "@/components/demos/world";
import { I18nProvider } from "@/lib/i18n";

/* Reports projects as the Projects scene does, then shows a window under the same world. */
function WithProjects({ names }: { names: string[] }) {
  const { reportProject } = useDemoWorld();
  useEffect(() => {
    names.forEach(reportProject);
  }, [names, reportProject]);
  return (
    <AppWindow>
      <p>content</p>
    </AppWindow>
  );
}

describe("AppWindow", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("shows the app's sidebar and title-bar labels in English", () => {
    render(
      <AppWindow mission="Add Google sign-in">
        <p>content</p>
      </AppWindow>,
    );
    for (const label of ["New mission", "Mission", "Board", "Search", "Workspace", "Loops", "Plugins", "Projects", "my-saas-app", "Add project", "now"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    for (const title of ["Live board", "Analytics", "Companion", "Docs", "Settings", "Inbox"]) {
      expect(screen.getByTitle(title)).toBeInTheDocument();
    }
    expect(screen.getByText("Add Google sign-in")).toBeInTheDocument();
  });

  it("keeps the search pill and drops New mission in Board mode", () => {
    render(
      <AppWindow view="board">
        <p>content</p>
      </AppWindow>,
    );
    expect(screen.queryByText("New mission")).toBeNull();
    expect(screen.getAllByText("my-saas-app")).toHaveLength(2);
  });

  it("lists no extra projects in an untouched world", () => {
    render(
      <AppWindow>
        <p>content</p>
      </AppWindow>,
    );
    expect(screen.getByText("my-saas-app").closest("aside")).not.toHaveClass("relative");
  });

  it("lists the projects the visitor added after the sample one, capped", () => {
    render(
      <DemoWorldProvider>
        <WithProjects names={["acme-api", "acme-web", "acme-docs", "acme-infra", "my-saas-app"]} />
      </DemoWorldProvider>,
    );
    const rows = ["my-saas-app", "acme-api", "acme-web", "acme-docs"].map((name) => screen.getByText(name));
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1].compareDocumentPosition(rows[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(screen.queryByText("acme-infra")).toBeNull();
    expect(screen.getAllByText("my-saas-app")).toHaveLength(1);
    /* Extra rows are clipped inside the column instead of stretching the window. */
    expect(screen.getByText("acme-api").closest("aside")).toHaveClass("relative");
    expect(screen.getByText("Add project")).toBeInTheDocument();
  });

  it("leaves an interactive projects slot alone", () => {
    render(
      <DemoWorldProvider>
        <AppWindow projects={<button type="button">my list</button>}>
          <p>content</p>
        </AppWindow>
      </DemoWorldProvider>,
    );
    expect(screen.getByRole("button", { name: "my list" })).toBeInTheDocument();
    expect(screen.queryByText("Add project")).toBeNull();
  });

  it("speaks the site's language with the app's own strings", async () => {
    window.localStorage.setItem("specrails-web:language", "es");
    render(
      <I18nProvider>
        <AppWindow>
          <p>content</p>
        </AppWindow>
      </I18nProvider>,
    );
    expect(await screen.findByText("Nueva misión")).toBeInTheDocument();
    for (const label of ["Misión", "Tablero", "Buscar", "Espacio de trabajo", "Proyectos", "Añadir proyecto"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByTitle("Ajustes")).toBeInTheDocument();
    expect(screen.queryByText("New mission")).toBeNull();
  });
});
